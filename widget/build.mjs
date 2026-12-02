import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const iconsPath = path.join(__dirname, "icons", "icons-base64.json");
const corePath = path.join(__dirname, "src", "core.js");
const uiPath = path.join(__dirname, "src", "scriptable-ui.js");
const outDir = path.join(__dirname, "dist");
const outPath = path.join(outDir, "ai-reset-radar.js");

const icons = JSON.parse(fs.readFileSync(iconsPath, "utf8").replace(/^\uFEFF/, ""));
const coreSrc = fs
  .readFileSync(corePath, "utf8")
  .replace(/\nif \(typeof module !== "undefined"[\s\S]*$/m, "")
  .trim();
const uiSrc = fs.readFileSync(uiPath, "utf8").trim();

const header = `// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-blue; icon-glyph: sync-alt;
/**
 * AI Reset Radar — iPhone Medium Widget for Scriptable
 * Monitors official ad-hoc quota reset announcements for Codex, Antigravity, and Claude.
 *
 * Data source: AIHOT Free Public REST API (https://aihot.news)
 * Icons: @lobehub/icons (embedded 84x84 Retina PNGs)
 * License: MIT (non-commercial / personal use per AIHOT API terms)
 *
 * Optional Widget Parameters (comma-separated):
 *   - (empty)     : Minimal Light Liquid Glass + OpenAI knot icon for Codex (Default)
 *   - codex-icon  : Use Codex blue-purple icon instead of OpenAI knot
 *   - dark        : Dark Liquid Glass appearance
 */
`;

const iconConst = `const EMBEDDED_ICONS = ${JSON.stringify(icons, null, 2)};`;

const bundle = [header, iconConst, coreSrc, uiSrc, ""].join("\n\n");

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outPath, bundle, "utf8");

const kb = (Buffer.byteLength(bundle, "utf8") / 1024).toFixed(1);
console.log(`Built ${outPath} (${kb} KB)`);
