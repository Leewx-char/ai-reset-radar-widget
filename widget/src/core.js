// Core state reducer, formatting, and AIHOT API policy helpers.
// Pure ES6 (no Scriptable/iOS globals) so it can be unit-tested directly in Node.js
// and bundled into widget/dist/ai-reset-radar.js by widget/build.mjs.

const APP_VERSION = "1.0.0";
const AIHOT_ORIGIN = "https://aihot.news";
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const FULL_HISTORY_MIN_COOLDOWN_MS = 11 * 60 * 1000; // AIHOT full endpoint limit: 1 req / 10 min
const FULL_HISTORY_REFRESH_TTL_MS = 24 * 60 * 60 * 1000; // Refresh empty-recent fallback once a day

const PRODUCTS = [
  {
    id: "codex",
    name: "Codex",
    iconKey: "openai",
    altIconKey: "codex-color",
    recentPath: "/api/v1/codex-resets/recent",
    fullPath: "/api/v1/codex-resets",
    pageUrl: "https://aihot.news/codex-reset",
    accounts: ["@thsottiaux", "@ajambrosino"],
  },
  {
    id: "antigravity",
    name: "Antigravity",
    iconKey: "antigravity-color",
    altIconKey: "antigravity-color",
    recentPath: "/api/v1/antigravity-resets/recent",
    fullPath: "/api/v1/antigravity-resets",
    pageUrl: "https://aihot.news/antigravity-reset",
    accounts: ["@_mohansolo"],
  },
  {
    id: "claude",
    name: "Claude",
    iconKey: "claude-color",
    altIconKey: "claude-color",
    recentPath: "/api/v1/claude-resets/recent",
    fullPath: "/api/v1/claude-resets",
    pageUrl: "https://aihot.news/claude-reset",
    accounts: ["@claudedevs", "@lydiahallie"],
  },
];

function pad2(n) {
  return String(n).padStart(2, "0");
}

function parseTimestamp(iso) {
  if (!iso || typeof iso !== "string") return null;
  // Support YYYY-MM-DD (occurredOn) by anchoring to Asia/Shanghai noon so date stays stable
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const ms = Date.parse(iso + "T12:00:00+08:00");
    return Number.isNaN(ms) ? null : ms;
  }
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms;
}

function isSameLocalDay(msA, msB) {
  const a = new Date(msA);
  const b = new Date(msB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatTimeHM(ms) {
  const d = new Date(ms);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function formatMonthDayHM(ms, nowMs) {
  const d = new Date(ms);
  const now = new Date(nowMs);
  const mmdd = `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`;
  const hm = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  if (d.getFullYear() !== now.getFullYear()) {
    return `${d.getFullYear()}/${mmdd}`;
  }
  return `${mmdd} ${hm}`;
}

function formatEstimateTime(event, nowMs) {
  const est = event.estimate || null;
  const sch = event.schedule || null;
  const fromMs = parseTimestamp((est && est.from) || (sch && sch.from));
  const throughMs = parseTimestamp((est && est.through) || (sch && sch.through));

  if (fromMs !== null) {
    if (isSameLocalDay(fromMs, nowMs)) {
      if (throughMs !== null && throughMs > fromMs && isSameLocalDay(throughMs, fromMs)) {
        return `预计 ${formatTimeHM(fromMs)}–${formatTimeHM(throughMs)}`;
      }
      return `预计 ${formatTimeHM(fromMs)}`;
    }
    return `预计 ${formatMonthDayHM(fromMs, nowMs)}`;
  }

  if (throughMs !== null) {
    if (isSameLocalDay(throughMs, nowMs)) {
      return `预计 ${formatTimeHM(throughMs)} 前`;
    }
    return `预计 ${formatMonthDayHM(throughMs, nowMs)}`;
  }

  return "待官方确认";
}

function getEffectiveStatus(event) {
  if (!event) return "none";
  if (event.presentation && event.presentation.status) {
    return event.presentation.status;
  }
  return event.status || "announced";
}

function isPendingStatus(pStatus) {
  return (
    pStatus === "announced" ||
    pStatus === "in_progress" ||
    pStatus === "expired_unconfirmed"
  );
}

function getEventSortTime(event) {
  return (
    parseTimestamp(event.updatedAt) ||
    parseTimestamp(event.confirmedAt) ||
    parseTimestamp(event.createdAt) ||
    parseTimestamp(event.occurredOn) ||
    0
  );
}

function pickPrimaryEvent(events, fallbackEvent, nowMs) {
  const list = Array.isArray(events) ? events.filter(Boolean) : [];
  const sorted = [...list].sort((a, b) => getEventSortTime(b) - getEventSortTime(a));

  // Prefer an active pending announcement (announced within 24h or landing window still upcoming)
  for (const ev of sorted) {
    const pStatus = getEffectiveStatus(ev);
    if (isPendingStatus(pStatus)) {
      const announcedMs = parseTimestamp(ev.createdAt) || parseTimestamp(ev.updatedAt);
      const estThroughMs =
        parseTimestamp(ev.estimate && ev.estimate.through) ||
        parseTimestamp(ev.estimate && ev.estimate.from) ||
        parseTimestamp(ev.schedule && ev.schedule.through) ||
        parseTimestamp(ev.schedule && ev.schedule.from);

      const announcedRecently =
        announcedMs !== null && nowMs - announcedMs <= TWENTY_FOUR_HOURS_MS;
      const upcomingWindow =
        estThroughMs !== null && estThroughMs + 2 * 60 * 60 * 1000 >= nowMs;

      if (announcedRecently || upcomingWindow || pStatus === "in_progress") {
        return ev;
      }
    }
  }

  if (sorted.length > 0) {
    return sorted[0];
  }
  return fallbackEvent || null;
}

function evaluateProductState(product, recentPayload, fallbackEvent, nowMs, meta) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  const events = recentPayload && Array.isArray(recentPayload.events) ? recentPayload.events : [];
  const primary = pickPrimaryEvent(events, fallbackEvent, now);
  const checkedAt =
    (recentPayload && recentPayload.checkedAt) ||
    (meta && meta.lastCheckedAt) ||
    null;

  const base = {
    id: product.id,
    name: product.name,
    iconKey: product.iconKey,
    altIconKey: product.altIconKey,
    pageUrl: product.pageUrl,
    checkedAt,
    stale: Boolean(meta && meta.stale),
    error: (meta && meta.error) || null,
    event: primary,
  };

  if (!primary) {
    const hasErr = Boolean(meta && meta.error);
    return {
      ...base,
      state: "unknown",
      statusText: hasErr ? "获取失败" : "暂无记录",
      timeText: "--",
      detailSummary: hasErr
        ? `数据拉取失败（${meta.error}），请检查网络后重试`
        : "近 7 日及历史快照中暂无公开重置记录",
      sourceUrl: product.pageUrl,
    };
  }

  const pStatus = getEffectiveStatus(primary);
  const latestPost = Array.isArray(primary.posts) && primary.posts.length > 0 ? primary.posts[0] : null;
  const sourceUrl = (latestPost && latestPost.url) || primary.url || product.pageUrl;
  const detailSummary =
    (latestPost && latestPost.text) ||
    primary.title ||
    primary.displayLabel ||
    "官方额度重置动态";

  // 1) Announced / In progress / Expired unconfirmed -> pending
  if (isPendingStatus(pStatus)) {
    const announcedMs = parseTimestamp(primary.createdAt) || parseTimestamp(primary.updatedAt);
    const estThroughMs =
      parseTimestamp(primary.estimate && primary.estimate.through) ||
      parseTimestamp(primary.estimate && primary.estimate.from) ||
      parseTimestamp(primary.schedule && primary.schedule.through) ||
      parseTimestamp(primary.schedule && primary.schedule.from);

    const isFreshAnnouncement =
      (announcedMs !== null && now - announcedMs <= TWENTY_FOUR_HOURS_MS) ||
      (estThroughMs !== null && estThroughMs >= now);

    if (isFreshAnnouncement || pStatus === "in_progress") {
      let statusText = "等待生效";
      if (pStatus === "in_progress") statusText = "正在生效";
      else if (pStatus === "expired_unconfirmed") statusText = "等待确认";

      return {
        ...base,
        state: "pending",
        statusText,
        timeText: formatEstimateTime(primary, now),
        detailSummary,
        sourceUrl,
      };
    }

    // Old unconfirmed announcement (>24h past window)
    const refMs = estThroughMs || announcedMs;
    return {
      ...base,
      state: "idle",
      statusText: "上次预告",
      timeText: refMs !== null ? formatMonthDayHM(refMs, now) : "--",
      detailSummary,
      sourceUrl,
    };
  }

  // 2) Confirmed or likely_completed
  const isLikely = pStatus === "likely_completed";
  const effectiveMs =
    parseTimestamp(primary.confirmedAt) ||
    (isLikely
      ? parseTimestamp(primary.estimate && primary.estimate.through) ||
        parseTimestamp(primary.estimate && primary.estimate.from)
      : null) ||
    parseTimestamp(primary.updatedAt) ||
    parseTimestamp(primary.createdAt) ||
    parseTimestamp(primary.occurredOn);

  if (effectiveMs !== null) {
    const ageMs = now - effectiveMs;
    if (ageMs <= TWENTY_FOUR_HOURS_MS && ageMs >= -10 * 60 * 1000) {
      const sameDay = isSameLocalDay(effectiveMs, now);
      let statusText = sameDay ? "今日已重置" : "24h内已重置";
      if (isLikely) {
        statusText = "预计已生效";
      }
      return {
        ...base,
        state: "active_24h",
        statusText,
        timeText: sameDay ? `${formatTimeHM(effectiveMs)} 生效` : formatMonthDayHM(effectiveMs, now),
        detailSummary,
        sourceUrl,
      };
    }

    // Older than 24h -> idle ("上次重置")
    return {
      ...base,
      state: "idle",
      statusText: "上次重置",
      timeText: formatMonthDayHM(effectiveMs, now),
      detailSummary,
      sourceUrl,
    };
  }

  return {
    ...base,
    state: "idle",
    statusText: "上次重置",
    timeText: primary.occurredOn || "--",
    detailSummary,
    sourceUrl,
  };
}

function shouldFetchFullHistory(recentPayload, cacheEntry, nowMs) {
  const events = recentPayload && Array.isArray(recentPayload.events) ? recentPayload.events : [];
  if (events.length > 0) return false;

  const entry = cacheEntry || {};
  const lastFullAttempt = entry.lastFullFetchedAt || 0;
  if (nowMs - lastFullAttempt < FULL_HISTORY_MIN_COOLDOWN_MS) {
    return false;
  }
  if (entry.fullRetryAfterUntil && nowMs < entry.fullRetryAfterUntil) {
    return false;
  }
  if (!entry.fallbackEvent) {
    return true;
  }
  return nowMs - lastFullAttempt >= FULL_HISTORY_REFRESH_TTL_MS;
}

function parseRetryAfterMs(headerValue, nowMs) {
  if (!headerValue) return 10 * 60 * 1000;
  const trimmed = String(headerValue).trim();
  const seconds = Number(trimmed);
  if (!Number.isNaN(seconds) && seconds >= 0) {
    return Math.max(30 * 1000, Math.min(seconds * 1000, 2 * 60 * 60 * 1000));
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    const delta = dateMs - nowMs;
    return Math.max(30 * 1000, Math.min(delta, 2 * 60 * 60 * 1000));
  }
  return 10 * 60 * 1000;
}

function generateUuidV4() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function buildRequestHeaders(actorId, etag) {
  const headers = {
    Accept: "application/json",
    "Accept-Encoding": "gzip",
    "User-Agent": `ai-reset-radar/${APP_VERSION} aihot-actor/${actorId}`,
  };
  if (etag) {
    headers["If-None-Match"] = etag;
  }
  return headers;
}

function parseWidgetParams(rawParam) {
  const text = String(rawParam || "").toLowerCase();
  const tokens = text
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    theme: tokens.includes("dark") ? "dark" : "light",
    useAltCodexIcon:
      tokens.includes("codex-icon") || tokens.includes("codex-color"),
  };
}

function trimPayloadForCache(payload) {
  if (!payload || typeof payload !== "object") return null;
  const events = Array.isArray(payload.events) ? payload.events.slice(0, 5) : [];
  return {
    schemaVersion: payload.schemaVersion || 1,
    timezone: payload.timezone || "Asia/Shanghai",
    today: payload.today || null,
    checkedAt: payload.checkedAt || null,
    historyFrom: payload.historyFrom || null,
    count: payload.count || events.length,
    events: events.map((ev) => ({
      id: ev.id,
      type: ev.type,
      displayLabel: ev.displayLabel || ev.label,
      presentation: ev.presentation || null,
      estimate: ev.estimate || null,
      status: ev.status,
      title: ev.title,
      scope: ev.scope,
      createdAt: ev.createdAt,
      updatedAt: ev.updatedAt,
      confirmedAt: ev.confirmedAt,
      occurredOn: ev.occurredOn,
      schedule: ev.schedule || null,
      url: ev.url,
      posts: Array.isArray(ev.posts)
        ? ev.posts.slice(0, 2).map((p) => ({
            id: p.id,
            author: p.author,
            publishedAt: p.publishedAt,
            stage: p.stage,
            text: p.text,
            url: p.url,
          }))
        : [],
    })),
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    APP_VERSION,
    AIHOT_ORIGIN,
    PRODUCTS,
    parseTimestamp,
    isSameLocalDay,
    formatTimeHM,
    formatMonthDayHM,
    formatEstimateTime,
    evaluateProductState,
    shouldFetchFullHistory,
    parseRetryAfterMs,
    generateUuidV4,
    buildRequestHeaders,
    parseWidgetParams,
    trimPayloadForCache,
  };
}
