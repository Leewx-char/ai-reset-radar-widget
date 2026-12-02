// Scriptable iOS runtime layer (cache, AIHOT HTTP client, Liquid Glass widget UI, in-app detail view).
// Bundled together with core.js and embedded Base64 icons by widget/build.mjs.

const CACHE_FILENAME = "ai-reset-radar-cache-v1.json";
const REFRESH_MINUTES = 15;

function getHeader(headers, targetName) {
  if (!headers || typeof headers !== "object") return null;
  const lower = targetName.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === lower) {
      return headers[key];
    }
  }
  return null;
}

function loadCacheStore() {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.cacheDirectory(), CACHE_FILENAME);
  try {
    if (fm.fileExists(path)) {
      const parsed = JSON.parse(fm.readString(path));
      if (parsed && typeof parsed === "object") {
        if (!parsed.actorId) parsed.actorId = generateUuidV4();
        if (!parsed.products) parsed.products = {};
        return { fm, path, data: parsed };
      }
    }
  } catch (_) {}
  return {
    fm,
    path,
    data: {
      version: 1,
      actorId: generateUuidV4(),
      products: {},
    },
  };
}

function saveCacheStore(store) {
  try {
    store.fm.writeString(store.path, JSON.stringify(store.data));
  } catch (_) {}
}

async function fetchJsonWithEtag(url, actorId, etag, timeoutSeconds) {
  const req = new Request(url);
  req.method = "GET";
  req.timeoutInterval = timeoutSeconds || 12;
  req.headers = buildRequestHeaders(actorId, etag);

  try {
    const raw = await req.loadString();
    const res = req.response || {};
    const status = Number(res.statusCode || 0);
    const nextEtag = getHeader(res.headers, "etag") || etag || null;
    const retryAfter = getHeader(res.headers, "retry-after");

    if (status === 304) {
      return { ok: true, notModified: true, status, etag: nextEtag, payload: null };
    }
    if (status >= 200 && status < 300) {
      const payload = raw ? JSON.parse(raw) : null;
      return { ok: true, notModified: false, status, etag: nextEtag, payload };
    }
    return {
      ok: false,
      notModified: false,
      status,
      etag,
      retryAfter,
      error: `HTTP ${status || "ERR"}`,
    };
  } catch (err) {
    return {
      ok: false,
      notModified: false,
      status: 0,
      etag,
      error: String((err && err.message) || err || "network_error"),
    };
  }
}

async function syncProduct(product, store, nowMs, forceRefresh) {
  const entry = store.data.products[product.id] || {};
  store.data.products[product.id] = entry;

  let stale = false;
  let error = null;

  const canPollRecent =
    forceRefresh || !entry.recentRetryAfterUntil || nowMs >= entry.recentRetryAfterUntil;

  if (canPollRecent) {
    const recentUrl = AIHOT_ORIGIN + product.recentPath;
    const res = await fetchJsonWithEtag(
      recentUrl,
      store.data.actorId,
      forceRefresh ? null : entry.recentEtag,
      12
    );

    if (res.ok) {
      entry.lastCheckedAt = new Date(nowMs).toISOString();
      entry.recentEtag = res.etag;
      entry.recentRetryAfterUntil = 0;
      if (!res.notModified && res.payload) {
        entry.recentPayload = trimPayloadForCache(res.payload);
        if (
          entry.recentPayload &&
          Array.isArray(entry.recentPayload.events) &&
          entry.recentPayload.events.length > 0
        ) {
          entry.fallbackEvent = entry.recentPayload.events[0];
        }
      }
    } else {
      stale = true;
      error = res.error;
      if (res.status === 429 || res.status === 503 || res.status === 566 || res.status === 567) {
        entry.recentRetryAfterUntil = nowMs + parseRetryAfterMs(res.retryAfter, nowMs);
      }
    }
  } else {
    stale = true;
  }

  // Fallback to full history endpoint only when /recent confirmed empty and cooldown allows
  const recentPayload = entry.recentPayload || null;
  const recentEvents =
    recentPayload && Array.isArray(recentPayload.events) ? recentPayload.events : [];
  const hasEmptyRecent = recentPayload !== null && recentEvents.length === 0;
  const cooldownElapsed =
    nowMs - (entry.lastFullFetchedAt || 0) >= FULL_HISTORY_MIN_COOLDOWN_MS;
  const shouldTryFull =
    (hasEmptyRecent && shouldFetchFullHistory(recentPayload, entry, nowMs)) ||
    (forceRefresh && hasEmptyRecent && (!entry.fallbackEvent || cooldownElapsed));

  if (shouldTryFull) {
    const fullUrl = AIHOT_ORIGIN + product.fullPath;
    const fullEtagToSend = forceRefresh || !entry.fallbackEvent ? null : entry.fullEtag;
    const fullRes = await fetchJsonWithEtag(
      fullUrl,
      store.data.actorId,
      fullEtagToSend,
      20
    );

    if (fullRes.ok) {
      entry.lastFullFetchedAt = nowMs;
      entry.fullEtag = fullRes.etag;
      entry.fullRetryAfterUntil = 0;
      if (!fullRes.notModified && fullRes.payload) {
        const rawEvents = Array.isArray(fullRes.payload.events)
          ? [...fullRes.payload.events].sort((a, b) => getEventSortTime(b) - getEventSortTime(a))
          : [];
        const trimmed = trimPayloadForCache({ ...fullRes.payload, events: rawEvents });
        if (trimmed && trimmed.events && trimmed.events.length > 0) {
          entry.fallbackEvent = trimmed.events[0];
        }
      }
    } else {
      stale = true;
      error = error || fullRes.error;
      if (
        fullRes.status === 429 ||
        fullRes.status === 503 ||
        fullRes.status === 566 ||
        fullRes.status === 567
      ) {
        entry.fullRetryAfterUntil = nowMs + parseRetryAfterMs(fullRes.retryAfter, nowMs);
      }
    }
  } else if (
    hasEmptyRecent &&
    !entry.fallbackEvent &&
    entry.fullRetryAfterUntil &&
    nowMs < entry.fullRetryAfterUntil
  ) {
    stale = true;
    error = error || "历史接口限流冷却中";
  }

  return evaluateProductState(product, entry.recentPayload, entry.fallbackEvent, nowMs, {
    lastCheckedAt: entry.lastCheckedAt,
    stale,
    error,
  });
}

async function loadAllProducts(forceRefresh) {
  const store = loadCacheStore();
  const nowMs = Date.now();
  const items = await Promise.all(
    PRODUCTS.map((p) => syncProduct(p, store, nowMs, Boolean(forceRefresh)))
  );
  saveCacheStore(store);
  return { items, nowMs };
}

function getThemePalette(theme) {
  if (theme === "dark") {
    return {
      gradientColors: [new Color("#1C212B"), new Color("#151922"), new Color("#0F131B")],
      gradientLocations: [0, 0.55, 1],
      titleColor: new Color("#F8FAFC"),
      timePrimaryColor: new Color("#E2E8F0"),
      timeIdleColor: new Color("#94A3B8"),
      dividerHex: "#FFFFFF",
      dividerMaxAlpha: 0.14,
      dotPending: "#FBBF24",
      dotActive: "#34D399",
      dotIdle: "#475569",
      statusPending: new Color("#FCD34D"),
      statusActive: new Color("#6EE7B7"),
      statusIdle: new Color("#94A3B8"),
      footerColor: new Color("#64748B"),
    };
  }

  // Default: Minimal Light + Apple iOS 26-27 Liquid Glass aesthetic
  return {
    gradientColors: [new Color("#FDFEFF"), new Color("#F5F8FC"), new Color("#EBF0F7")],
    gradientLocations: [0, 0.52, 1],
    titleColor: new Color("#0F172A"),
    timePrimaryColor: new Color("#1E293B"),
    timeIdleColor: new Color("#475569"),
    dividerHex: "#64748B",
    dividerMaxAlpha: 0.17,
    dotPending: "#F59E0B",
    dotActive: "#10B981",
    dotIdle: "#CBD5E1",
    statusPending: new Color("#B45309"),
    statusActive: new Color("#047857"),
    statusIdle: new Color("#64748B"),
    footerColor: new Color("#94A3B8"),
  };
}

function decodeEmbeddedIcon(iconKey) {
  const b64 = EMBEDDED_ICONS[iconKey] || EMBEDDED_ICONS.openai;
  return Image.fromData(Data.fromBase64String(b64));
}

function drawStatusDotImage(state, palette) {
  const size = 14;
  const ctx = new DrawContext();
  ctx.size = new Size(size, size);
  ctx.opaque = false;
  ctx.respectScreenScale = true;

  if (state === "pending") {
    ctx.setFillColor(new Color(palette.dotPending, 0.22));
    ctx.fillEllipse(new Rect(1, 1, 12, 12));
    ctx.setFillColor(new Color(palette.dotPending, 1));
    ctx.fillEllipse(new Rect(3.5, 3.5, 7, 7));
  } else if (state === "active_24h") {
    ctx.setFillColor(new Color(palette.dotActive, 0.2));
    ctx.fillEllipse(new Rect(1, 1, 12, 12));
    ctx.setFillColor(new Color(palette.dotActive, 1));
    ctx.fillEllipse(new Rect(3.5, 3.5, 7, 7));
  } else {
    ctx.setFillColor(new Color(palette.dotIdle, 0.95));
    ctx.fillEllipse(new Rect(4, 4, 6, 6));
  }

  return ctx.getImage();
}

function drawVerticalDividerImage(palette) {
  const width = 1;
  const height = 104;
  const ctx = new DrawContext();
  ctx.size = new Size(width, height);
  ctx.opaque = false;
  ctx.respectScreenScale = true;

  // Soft tapered glass divider (fades smoothly at top and bottom ends)
  const segments = 26;
  const segH = height / segments;
  for (let i = 0; i < segments; i++) {
    const t = (i + 0.5) / segments;
    const envelope = Math.sin(t * Math.PI); // 0 at ends -> 1 at center
    const alpha = palette.dividerMaxAlpha * Math.pow(envelope, 0.75);
    ctx.setFillColor(new Color(palette.dividerHex, alpha));
    ctx.fillRect(new Rect(0, i * segH, width, segH + 0.5));
  }
  return ctx.getImage();
}

function getMediumColumnWidth() {
  try {
    const screenW = Device.screenSize().width;
    if (screenW >= 428) return 110; // Plus / Pro Max (364pt medium widget)
    if (screenW >= 390) return 102; // Standard 6.1" / 6.3" (338pt medium widget)
  } catch (_) {}
  return 98; // Compact / mini / SE (329pt medium widget)
}

function buildMediumWidget(items, options, nowMs) {
  const palette = getThemePalette(options.theme);
  const widget = new ListWidget();
  widget.setPadding(12, 8, 12, 8);

  const grad = new LinearGradient();
  grad.colors = palette.gradientColors;
  grad.locations = palette.gradientLocations;
  grad.startPoint = new Point(0, 0);
  grad.endPoint = new Point(1, 1);
  widget.backgroundGradient = grad;

  // Schedule next iOS refresh (~15 min, respecting AIHOT 10-min collection cadence)
  widget.refreshAfterDate = new Date(nowMs + REFRESH_MINUTES * 60 * 1000);

  const mainRow = widget.addStack();
  mainRow.layoutHorizontally();
  mainRow.centerAlignContent();
  mainRow.addSpacer();

  const colWidth = getMediumColumnWidth();
  const dividerImg = drawVerticalDividerImage(palette);

  items.forEach((item, index) => {
    if (index > 0) {
      const divWrap = mainRow.addStack();
      divWrap.layoutVertically();
      divWrap.centerAlignContent();
      divWrap.setPadding(0, 2, 0, 2);
      const divEl = divWrap.addImage(dividerImg);
      divEl.imageSize = new Size(1, 104);
      divEl.resizable = false;
    }

    const col = mainRow.addStack();
    col.layoutVertically();
    col.centerAlignContent();
    col.setPadding(2, 3, 2, 3);
    col.size = new Size(colWidth, 126); // Exact 1/3 equal width across all iPhone sizes

    // Header row: mathematically centered 28x28 desktop icon + top-right status dot only
    const headRow = col.addStack();
    headRow.layoutHorizontally();
    headRow.topAlignContent();

    // Left balance box matches right dot box (14pt) so icon stays centered
    const leftBal = headRow.addStack();
    leftBal.size = new Size(14, 14);

    headRow.addSpacer();

    const iconWrap = headRow.addStack();
    iconWrap.setPadding(4, 0, 0, 0);
    const chosenIconKey =
      item.id === "codex" && options.useAltCodexIcon ? item.altIconKey : item.iconKey;
    const iconEl = iconWrap.addImage(decodeEmbeddedIcon(chosenIconKey));
    iconEl.imageSize = new Size(28, 28);
    iconEl.resizable = true;
    iconEl.applyFittingContentMode();
    if (chosenIconKey === "openai" && options.theme === "dark") {
      iconEl.tintColor = palette.titleColor;
    }

    headRow.addSpacer();

    const dotWrap = headRow.addStack();
    dotWrap.size = new Size(14, 14);
    dotWrap.topAlignContent();
    const dotEl = dotWrap.addImage(drawStatusDotImage(item.state, palette));
    dotEl.imageSize = new Size(14, 14);
    dotEl.resizable = false;

    // Product name snug right below the icon
    col.addSpacer(4);
    const nameRow = col.addStack();
    nameRow.layoutHorizontally();
    nameRow.addSpacer();
    const nameEl = nameRow.addText(item.name);
    nameEl.font = Font.semiboldSystemFont(12.5);
    nameEl.textColor = palette.titleColor;
    nameEl.lineLimit = 1;
    nameEl.minimumScaleFactor = 0.78;
    nameRow.addSpacer();

    col.addSpacer();

    // Bottom status text (no large colored card background)
    const statusRow = col.addStack();
    statusRow.layoutHorizontally();
    statusRow.addSpacer();
    const statusEl = statusRow.addText(item.statusText);
    statusEl.font = Font.mediumSystemFont(10.5);
    statusEl.lineLimit = 1;
    statusEl.minimumScaleFactor = 0.8;
    if (item.state === "pending") {
      statusEl.textColor = palette.statusPending;
    } else if (item.state === "active_24h") {
      statusEl.textColor = palette.statusActive;
    } else {
      statusEl.textColor = palette.statusIdle;
    }
    statusRow.addSpacer();

    col.addSpacer(2);

    // Bottom time text
    const timeRow = col.addStack();
    timeRow.layoutHorizontally();
    timeRow.addSpacer();
    const timeEl = timeRow.addText(item.timeText);
    timeEl.font = Font.semiboldSystemFont(11);
    timeEl.textColor =
      item.state === "idle" || item.state === "unknown"
        ? palette.timeIdleColor
        : palette.timePrimaryColor;
    timeEl.lineLimit = 1;
    timeEl.minimumScaleFactor = 0.72;
    timeRow.addSpacer();

    col.addSpacer(4);
  });

  mainRow.addSpacer();

  return widget;
}

async function presentDetailTable(items, options, nowMs) {
  const table = new UITable();
  table.showSeparators = true;

  const header = new UITableRow();
  header.isHeader = true;
  header.height = 54;
  const hCell = header.addText(
    "AI 额度重置监控",
    `已同步 · ${formatTimeHM(nowMs)} · 数据来源 AIHOT`
  );
  hCell.titleFont = Font.boldSystemFont(18);
  hCell.subtitleFont = Font.systemFont(12);
  hCell.subtitleColor = Color.gray();
  table.addRow(header);

  for (const item of items) {
    const row = new UITableRow();
    row.height = 84;
    row.dismissOnSelect = false;

    const chosenIconKey =
      item.id === "codex" && options.useAltCodexIcon ? item.altIconKey : item.iconKey;
    const iconCell = row.addImage(decodeEmbeddedIcon(chosenIconKey));
    iconCell.widthWeight = 16;

    const dotPrefix =
      item.state === "pending" ? "🟠 " : item.state === "active_24h" ? "🟢 " : "⚪ ";
    const ev = item.event;
    const audience =
      ev && ev.presentation && ev.presentation.audienceZh
        ? ` · ${ev.presentation.audienceZh}`
        : "";
    const titleLine = `${item.name}  ${dotPrefix}${item.statusText} (${item.timeText})`;
    const subLine = `${item.detailSummary}${audience}`;

    const textCell = row.addText(titleLine, subLine);
    textCell.widthWeight = 84;
    textCell.titleFont = Font.semiboldSystemFont(14);
    textCell.subtitleFont = Font.systemFont(12);
    textCell.subtitleColor = Color.gray();

    row.onSelect = async () => {
      const alert = new Alert();
      alert.title = `${item.name} · ${item.statusText}`;
      const lines = [item.timeText];
      if (item.detailSummary) lines.push("", item.detailSummary);
      if (ev && ev.estimate && ev.estimate.label) {
        lines.push("", `预计窗口：${ev.estimate.label}`);
      }
      if (ev && ev.posts && ev.posts[0] && ev.posts[0].author) {
        lines.push(`来源账号：@${ev.posts[0].author}`);
      }
      alert.message = lines.join("\n");
      alert.addAction("打开 AIHOT 重置监控页");
      if (item.sourceUrl && item.sourceUrl !== item.pageUrl) {
        alert.addAction("查看官方 X 原帖");
      }
      alert.addCancelAction("关闭");
      const idx = await alert.presentSheet();
      if (idx === 0) {
        Safari.open(item.pageUrl);
      } else if (idx === 1 && item.sourceUrl && item.sourceUrl !== item.pageUrl) {
        Safari.open(item.sourceUrl);
      }
    };

    table.addRow(row);
  }

  const previewRow = new UITableRow();
  previewRow.height = 50;
  previewRow.dismissOnSelect = false;
  const pCell = previewRow.addText("预览桌面横条小组件 (Medium)");
  pCell.titleFont = Font.semiboldSystemFont(14);
  pCell.titleColor = new Color("#007AFF");
  previewRow.onSelect = async () => {
    const w = buildMediumWidget(items, options, nowMs);
    await w.presentMedium();
  };
  table.addRow(previewRow);

  const refreshRow = new UITableRow();
  refreshRow.height = 50;
  refreshRow.dismissOnSelect = true;
  const rCell = refreshRow.addText("立即刷新数据");
  rCell.titleFont = Font.systemFont(14);
  rCell.titleColor = new Color("#007AFF");
  refreshRow.onSelect = async () => {
    const fresh = await loadAllProducts(true);
    await presentDetailTable(fresh.items, options, fresh.nowMs);
  };
  table.addRow(refreshRow);

  const attrRow = new UITableRow();
  attrRow.height = 44;
  attrRow.dismissOnSelect = false;
  const aCell = attrRow.addText("数据来源：AIHOT (aihot.news)", "个人非商业免费开源组件 · 点击访问 AIHOT");
  aCell.titleFont = Font.systemFont(12);
  aCell.titleColor = Color.gray();
  aCell.subtitleFont = Font.systemFont(11);
  aCell.subtitleColor = Color.gray();
  attrRow.onSelect = () => Safari.open("https://aihot.news/codex-reset");
  table.addRow(attrRow);

  await table.present(false);
}

async function main() {
  const options = parseWidgetParams(args.widgetParameter);
  const { items, nowMs } = await loadAllProducts(false);

  if (config.runsInWidget) {
    const widget = buildMediumWidget(items, options, nowMs);
    Script.setWidget(widget);
    Script.complete();
    return;
  }

  await presentDetailTable(items, options, nowMs);
  Script.complete();
}

await main();
