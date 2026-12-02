import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const bundleCode = fs.readFileSync(
  path.join(rootDir, "widget", "dist", "ai-reset-radar.js"),
  "utf8"
);
const codexRaw = fs.readFileSync(path.join(rootDir, "docs", "sample-codex.json"), "utf8");
const agyRaw = fs.readFileSync(path.join(rootDir, "docs", "sample-antigravity.json"), "utf8");
const claudeRaw = fs.readFileSync(path.join(rootDir, "docs", "sample-claude.json"), "utf8");

function makeWidgetMock() {
  const texts = [];
  const images = [];
  function createStack() {
    return {
      size: null,
      layoutHorizontally() {},
      layoutVertically() {},
      centerAlignContent() {},
      topAlignContent() {},
      setPadding() {},
      addSpacer() {},
      addStack() {
        return createStack();
      },
      addImage(img) {
        const node = {
          img,
          imageSize: null,
          cornerRadius: 0,
          resizable: true,
          contentMode: null,
          tintColor: null,
          applyFittingContentMode() {
            this.contentMode = "fitting";
          },
          applyFillingContentMode() {
            this.contentMode = "filling";
          },
        };
        images.push(node);
        return node;
      },
      addText(str) {
        const node = { text: str, font: null, textColor: null, lineLimit: 0, minimumScaleFactor: 1 };
        texts.push(node);
        return node;
      },
    };
  }
  return {
    texts,
    images,
    ListWidget: class {
      constructor() {
        this.backgroundGradient = null;
        this.refreshAfterDate = null;
      }
      setPadding() {}
      addStack() {
        return createStack();
      }
    },
  };
}

test("Scriptable widget runtime smoke test executes end-to-end with live snapshots and ETag", async () => {
  const files = new Map();
  const requests = [];
  const widgetMock = makeWidgetMock();
  let setWidgetCalled = false;
  let completeCalled = false;

  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    Promise,
    Number,
    String,
    Array,
    Object,
    Boolean,
    RegExp,
    Error,
    args: { widgetParameter: "" },
    config: { runsInWidget: true },
    Device: { screenSize: () => ({ width: 393, height: 852 }) },
    FileManager: {
      local: () => ({
        cacheDirectory: () => "/cache",
        joinPath: (a, b) => `${a}/${b}`,
        fileExists: (p) => files.has(p),
        readString: (p) => files.get(p),
        writeString: (p, v) => files.set(p, v),
      }),
    },
    Data: { fromBase64String: (s) => ({ b64Len: s.length }) },
    Image: { fromData: (d) => ({ kind: "png", ...d }) },
    Size: class {
      constructor(w, h) {
        this.width = w;
        this.height = h;
      }
    },
    Point: class {
      constructor(x, y) {
        this.x = x;
        this.y = y;
      }
    },
    Rect: class {
      constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.width = w;
        this.height = h;
      }
    },
    Color: class {
      constructor(hex, alpha = 1) {
        this.hex = hex;
        this.alpha = alpha;
      }
    },
    Font: {
      semiboldSystemFont: (s) => ({ weight: "semibold", size: s }),
      mediumSystemFont: (s) => ({ weight: "medium", size: s }),
      boldSystemFont: (s) => ({ weight: "bold", size: s }),
      systemFont: (s) => ({ weight: "regular", size: s }),
    },
    LinearGradient: class {},
    DrawContext: class {
      setFillColor() {}
      fillEllipse() {}
      fillRect() {}
      getImage() {
        return { kind: "drawn" };
      }
    },
    ListWidget: widgetMock.ListWidget,
    Request: class {
      constructor(url) {
        this.url = url;
        this.headers = {};
        this.response = {};
      }
      async loadString() {
        requests.push({ url: this.url, headers: { ...this.headers } });
        if (this.url.endsWith("/codex-resets/recent")) {
          this.response = { statusCode: 200, headers: { ETag: 'W/"codex-1"' } };
          return codexRaw;
        }
        if (this.url.endsWith("/antigravity-resets/recent")) {
          this.response = { statusCode: 200, headers: { ETag: 'W/"agy-1"' } };
          return agyRaw;
        }
        if (this.url.endsWith("/claude-resets/recent")) {
          this.response = { statusCode: 200, headers: { ETag: 'W/"claude-1"' } };
          return claudeRaw;
        }
        if (this.url.endsWith("/claude-resets")) {
          this.response = { statusCode: 200, headers: { ETag: 'W/"claude-full-1"' } };
          return JSON.stringify({
            schemaVersion: 1,
            count: 1,
            events: [
              {
                id: "claude-hist-1",
                type: "direct_reset",
                status: "confirmed",
                presentation: { status: "confirmed" },
                confirmedAt: "2026-11-15T10:00:00.000+08:00",
                createdAt: "2026-11-15T10:00:00.000+08:00",
                updatedAt: "2026-11-15T10:00:00.000+08:00",
                title: "Claude 额度重置已完成",
                posts: [],
                url: "https://aihot.news/claude-reset",
              },
            ],
          });
        }
        this.response = { statusCode: 404, headers: {} };
        return "";
      }
    },
    Script: {
      setWidget: () => {
        setWidgetCalled = true;
      },
      complete: () => {
        completeCalled = true;
      },
    },
  };

  const ctx = vm.createContext(sandbox);
  await vm.runInContext(`(async () => {\n${bundleCode}\n})()`, ctx);

  assert.equal(setWidgetCalled, true, "Script.setWidget must be called");
  assert.equal(completeCalled, true, "Script.complete must be called");

  // Verify 3 recent calls + 1 full-history fallback call for empty Claude recent
  assert.equal(requests.length, 4);
  assert.ok(requests.every((r) => r.headers["Accept-Encoding"] === "gzip"));
  assert.ok(requests.some((r) => r.url.endsWith("/claude-resets")));

  // Verify rendered texts contain all 3 products + fallback time for Claude
  const renderedTexts = widgetMock.texts.map((t) => t.text);
  assert.ok(renderedTexts.includes("Codex"));
  assert.ok(renderedTexts.includes("Antigravity"));
  assert.ok(renderedTexts.includes("Claude"));
  assert.ok(renderedTexts.includes("上次重置"));
  assert.ok(renderedTexts.some((t) => t.startsWith("11/15")));

  // Verify 3 icons + 3 status dots + 2 vertical dividers = 8 images
  assert.equal(widgetMock.images.length, 8);

  // Verify the 3 product icons scale down cleanly (resizable + fitting, no rounded clipping)
  const productIcons = widgetMock.images.filter((node) => node.img && node.img.kind === "png");
  assert.equal(productIcons.length, 3);
  for (const icon of productIcons) {
    assert.equal(icon.resizable, true, "84x84 Retina PNG icons must be resizable to fit 28x28pt");
    assert.equal(icon.contentMode, "fitting");
    assert.equal(icon.cornerRadius, 0, "Transparent brand marks should not be clipped by cornerRadius");
    assert.deepEqual(
      { w: icon.imageSize.width, h: icon.imageSize.height },
      { w: 28, h: 28 }
    );
  }

  // Verify cache persisted actorId, ETags, and Claude fallbackEvent
  const cached = JSON.parse(files.get("/cache/ai-reset-radar-cache-v1.json"));
  assert.ok(cached.actorId);
  assert.equal(cached.products.codex.recentEtag, 'W/"codex-1"');
  assert.equal(cached.products.claude.fallbackEvent.id, "claude-hist-1");
});
