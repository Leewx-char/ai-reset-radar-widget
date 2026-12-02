import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const core = require(path.join(rootDir, "widget", "src", "core.js"));
const codexSample = JSON.parse(
  fs.readFileSync(path.join(rootDir, "docs", "sample-codex.json"), "utf8")
);
const antigravitySample = JSON.parse(
  fs.readFileSync(path.join(rootDir, "docs", "sample-antigravity.json"), "utf8")
);
const claudeSample = JSON.parse(
  fs.readFileSync(path.join(rootDir, "docs", "sample-claude.json"), "utf8")
);

const NOW_ISO = "2026-12-01T18:30:00+08:00";
const NOW_MS = Date.parse(NOW_ISO);

test("Real Codex snapshot (announced for tomorrow) -> pending + 预计时间", () => {
  const product = core.PRODUCTS.find((p) => p.id === "codex");
  const result = core.evaluateProductState(product, codexSample, null, NOW_MS);
  assert.equal(result.state, "pending");
  assert.equal(result.statusText, "等待生效");
  assert.match(result.timeText, /^预计 \d{2}\/\d{2} \d{2}:\d{2}$/);
  assert.equal(result.iconKey, "openai");
  assert.equal(result.sourceUrl, "https://x.com/thsottiaux/status/2127647342405054646");
});

test("Real Antigravity snapshot (confirmed 4h ago) -> active_24h + 今日已重置", () => {
  const product = core.PRODUCTS.find((p) => p.id === "antigravity");
  const result = core.evaluateProductState(product, antigravitySample, null, NOW_MS);
  assert.equal(result.state, "active_24h");
  assert.equal(result.statusText, "今日已重置");
  assert.match(result.timeText, /^\d{2}:\d{2} 生效$/);
  assert.equal(result.iconKey, "antigravity-color");
});

test("Real Claude snapshot (empty recent) triggers full-history fallback and uses cached historical event", () => {
  const product = core.PRODUCTS.find((p) => p.id === "claude");

  // No cached fallback yet -> should trigger full-history fetch
  assert.equal(core.shouldFetchFullHistory(claudeSample, {}, NOW_MS), true);

  // Immediately after full-history attempt -> cooldown blocks repeat calls (<11 min)
  assert.equal(
    core.shouldFetchFullHistory(claudeSample, { lastFullFetchedAt: NOW_MS - 5 * 60 * 1000 }, NOW_MS),
    false
  );

  // With cached historical event -> shows 上次重置 instead of blank
  const fallbackEvent = {
    id: "claude-old-1",
    type: "direct_reset",
    status: "confirmed",
    presentation: { status: "confirmed" },
    confirmedAt: "2026-11-18T09:15:00.000+08:00",
    createdAt: "2026-11-18T09:15:00.000+08:00",
    updatedAt: "2026-11-18T09:15:00.000+08:00",
    title: "Claude 额度重置已完成",
    posts: [{ author: "claudedevs", text: "We reset weekly limits.", url: "https://x.com/claudedevs/status/1" }],
    url: "https://aihot.news/claude-reset",
  };
  const result = core.evaluateProductState(product, claudeSample, fallbackEvent, NOW_MS);
  assert.equal(result.state, "idle");
  assert.equal(result.statusText, "上次重置");
  assert.match(result.timeText, /^11\/18 \d{2}:\d{2}$/);
  assert.equal(core.shouldFetchFullHistory(claudeSample, { fallbackEvent, lastFullFetchedAt: NOW_MS - 60 * 60 * 1000 }, NOW_MS), false);
});

test("Confirmed reset > 24h ago transitions cleanly to idle (上次重置)", () => {
  const product = core.PRODUCTS.find((p) => p.id === "antigravity");
  const laterMs = Date.parse("2026-12-03T10:00:00+08:00");
  const result = core.evaluateProductState(product, antigravitySample, null, laterMs);
  assert.equal(result.state, "idle");
  assert.equal(result.statusText, "上次重置");
  assert.match(result.timeText, /^12\/01 \d{2}:\d{2}$/);
});

test("Confirmed reset within 24h across midnight shows 24h内已重置 (not misleading 今日)", () => {
  const product = core.PRODUCTS.find((p) => p.id === "antigravity");
  const nextMorningMs = Date.parse("2026-12-02T09:00:00+08:00");
  const result = core.evaluateProductState(product, antigravitySample, null, nextMorningMs);
  assert.equal(result.state, "active_24h");
  assert.equal(result.statusText, "24h内已重置");
  assert.match(result.timeText, /^12\/01 \d{2}:\d{2}$/);
});

test("Same-day pending estimate formats compact HH:mm–HH:mm window", () => {
  const product = core.PRODUCTS.find((p) => p.id === "codex");
  const morningOfReset = Date.parse("2026-12-02T06:00:00+08:00");
  const result = core.evaluateProductState(product, codexSample, null, morningOfReset);
  assert.equal(result.state, "pending");
  assert.equal(result.statusText, "等待生效");
  assert.match(result.timeText, /^预计 \d{2}:\d{2}–\d{2}:\d{2}$/);
});

test("in_progress and likely_completed presentation statuses map accurately", () => {
  const product = core.PRODUCTS.find((p) => p.id === "codex");
  const inProgressPayload = {
    events: [
      {
        id: "ev-ip",
        status: "announced",
        presentation: { status: "in_progress" },
        createdAt: "2026-12-01T17:00:00+08:00",
        updatedAt: "2026-12-01T18:00:00+08:00",
        estimate: { from: "2026-12-01T18:00:00+08:00", through: "2026-12-01T20:00:00+08:00" },
        posts: [],
      },
    ],
  };
  const r1 = core.evaluateProductState(product, inProgressPayload, null, NOW_MS);
  assert.equal(r1.state, "pending");
  assert.equal(r1.statusText, "正在生效");

  const likelyPayload = {
    events: [
      {
        id: "ev-lc",
        status: "announced",
        presentation: { status: "likely_completed" },
        createdAt: "2026-12-01T08:00:00+08:00",
        updatedAt: "2026-12-01T08:00:00+08:00",
        estimate: { from: "2026-12-01T12:00:00+08:00", through: "2026-12-01T14:00:00+08:00" },
        posts: [],
      },
    ],
  };
  const r2 = core.evaluateProductState(product, likelyPayload, null, NOW_MS);
  assert.equal(r2.state, "active_24h");
  assert.equal(r2.statusText, "预计已生效");
});

test("AIHOT headers always include gzip, actor UA, and optional ETag", () => {
  const uuid = core.generateUuidV4();
  assert.match(uuid, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);

  const h1 = core.buildRequestHeaders(uuid, null);
  assert.equal(h1["Accept-Encoding"], "gzip");
  assert.match(h1["User-Agent"], new RegExp(`aihot-actor/${uuid}`));
  assert.equal("If-None-Match" in h1, false);

  const h2 = core.buildRequestHeaders(uuid, 'W/"abc123"');
  assert.equal(h2["If-None-Match"], 'W/"abc123"');
});

test("Widget parameter parsing defaults to Minimal Light + OpenAI icon", () => {
  assert.deepEqual(core.parseWidgetParams(""), { theme: "light", useAltCodexIcon: false });
  assert.deepEqual(core.parseWidgetParams("codex-icon"), { theme: "light", useAltCodexIcon: true });
  assert.deepEqual(core.parseWidgetParams("dark, codex-icon"), { theme: "dark", useAltCodexIcon: true });
});

test("Bundled widget/dist/ai-reset-radar.js parses cleanly inside Scriptable async context", () => {
  const bundlePath = path.join(rootDir, "widget", "dist", "ai-reset-radar.js");
  assert.equal(fs.existsSync(bundlePath), true, "dist bundle must exist");
  const code = fs.readFileSync(bundlePath, "utf8");
  assert.ok(code.includes("EMBEDDED_ICONS"), "embedded icons must be present");
  assert.ok(code.includes("Accept-Encoding"), "gzip header must be present");
  assert.ok(code.length < 60 * 1024, `bundle should stay lightweight (<60KB), got ${code.length}B`);

  // Verify valid JS syntax inside Scriptable's top-level async wrapper
  assert.doesNotThrow(() => {
    new Function(`return (async () => {\n${code}\n});`);
  });
});
