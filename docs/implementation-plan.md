# 实施计划：AI 额度重置监控 iPhone 横条桌面小组件

> [!IMPORTANT]
> **架构更新说明（已落地版本）**：调研后续发现 [AIHOT 官方免费公开 REST API](https://aihot.news/agent?tab=api) 已直接提供 Codex / Antigravity / Claude 三个专用重置接口，且条款禁止自建公共代理转发。因此最终实现已大幅简化为**纯客户端直连架构（零后端、零成本）**，成品代码见 `widget/dist/ai-reset-radar.js`，使用说明见根目录 `README.md`。下文保留早期自建采集器调研方案作为历史参考。

> 目标：打造一个面向开源社区发布的轻量级、高颜值 **iPhone 中号横条桌面小组件**，专门捕捉 **Codex、Antigravity、Claude** 三款产品负责人在 X 上发布的不定时手动重置公告。  
> 核心体验：**用户侧 0 电脑依赖、0 Token 隐私风险、开箱即用**；开发者侧纯 Windows 可完成全部开发与自动化部署。

---

## 一、产品规格与交互设计

### 1. 小组件版式（iPhone Medium Widget · 约 329×155 pt）
整个横条卡片水平均分为 **3 块独立区域**（三列等宽卡片），从左到右依次为：
1. **Codex**（OpenAI / Codex 图标）
2. **Antigravity**（Google Antigravity 图标）
3. **Claude**（Anthropic Claude 图标）

顶部可选留一行极简状态栏（项目名 + 最后同步时间），主体 80% 空间全部留给这三块区域，确保一眼扫清、不显拥挤。

### 2. 每个区域的状态展示规则
每个产品区块维护独立状态，按以下 3 种状态清晰区分：

| 状态枚举 | 触发条件 | 区块内主展示文案 | 视觉表现 |
| :--- | :--- | :--- | :--- |
| **`pending`（待生效）** | **最近 24 小时内**官方/负责人宣布了重置，且当前时间早于预计生效时间（或尚无生效确认） | `等待重置生效`<br>`预计 08:30`（或 `预计今日 08:30-13:30`） | 琥珀色/橙色高亮描边 + 呼吸感状态点，最吸睛 |
| **`active_24h`（24h 内已重置）** | **最近 24 小时内**宣布的重置已到达/确认生效 | `今日已重置`<br>`10:30 生效`（或 `3小时前`） | 翡翠绿高亮徽章，提醒趁满血使用 |
| **`idle`（常态）** | 距离上次重置已超过 24 小时 | `上次重置`<br>`11/28 09:00`（副行可显示 `3天前`） | 克制的深色/浅色原生质感卡片，低视觉干扰 |

- **点击交互**：点击组件可打开网页详情页（或在 Scriptable 内置列表点击具体产品直达那条原 X 推文核实）。

---

## 二、系统架构与数据流

```mermaid
flowchart LR
    A["X 关键账号 (9-12个)<br/>@thsottiaux / @_mohansolo / @bcherny 等"] --> B["GitHub Actions 定时采集<br/>每 10 分钟跑一次"]
    A2["免费辅助源<br/>aihot.news / OpenAI & Anthropic Status"] --> B
    A3["手动/社区兜底<br/>GitHub Issue 触发立即收录"] --> B
    B --> C["规则粗筛 + 轻量 LLM 判别<br/>提取: 产品 / 状态 / 预计时间 / 摘要"]
    C --> D["GitHub Pages 静态托管<br/>public/resets.json + feed.xml"]
    D --> E["iPhone Scriptable 横条组件<br/>三栏展示 + 本地离线缓存"]
    C -->|"检测到新公告"| F["可选即时推送<br/>Bark / Telegram / RSS"]
```

### 标准化数据契约（`public/resets.json`）
```json
{
  "schemaVersion": 1,
  "updatedAt": "2026-12-01T08:30:00Z",
  "products": {
    "codex": {
      "name": "Codex",
      "status": "pending",
      "announcedAt": "2026-12-01T07:15:00Z",
      "estimatedAt": "2026-12-01T10:00:00Z",
      "estimatedText": "预计 18:00",
      "lastResetAt": "2026-11-26T16:00:00Z",
      "summary": "Tibo 宣布全员重置本周额度",
      "sourceAuthor": "@thsottiaux",
      "sourceUrl": "https://x.com/thsottiaux/status/..."
    },
    "antigravity": {
      "name": "Antigravity",
      "status": "idle",
      "announcedAt": null,
      "estimatedAt": null,
      "estimatedText": null,
      "lastResetAt": "2026-11-28T01:00:00Z",
      "summary": "Varun 宣布节假日全员 Gemini 额度重置",
      "sourceAuthor": "@_mohansolo",
      "sourceUrl": "https://x.com/_mohansolo/status/..."
    },
    "claude": {
      "name": "Claude",
      "status": "idle",
      "announcedAt": null,
      "estimatedAt": null,
      "estimatedText": null,
      "lastResetAt": "2026-11-20T18:00:00Z",
      "summary": "新模型上线附带免费额度重置",
      "sourceAuthor": "@claudeai",
      "sourceUrl": "https://x.com/claudeai/status/..."
    }
  }
}
```

---

## 三、仓库目录结构规划

```text
d:\额度重置组件\
├── config/
│   └── watchlist.json            # 三家监听的 X 账号与关键词规则（社区可提 PR 维护）
├── collector/                    # Node.js + TypeScript 采集与判别引擎
│   ├── src/
│   │   ├── adapters/             # 可插拔信源：twitterapi.io / x-api-v2 / aihot-fallback
│   │   ├── classifier.ts         # 关键词粗筛 + LLM 结构化提取（判断是否真重置 & 预计时间）
│   │   ├── notifier.ts           # Bark / Telegram / Webhook 推送与 RSS 生成
│   │   └── index.ts              # 主入口：合并更新 public/resets.json
│   └── package.json
├── widget/
│   ├── icons/                    # 三家产品 48x48 PNG 图标与 Base64 生成脚本
│   └── scriptable-widget.js      # iPhone Scriptable 中号横条小组件源码（零依赖单文件）
├── web/
│   └── index.html                # GitHub Pages 实时预览页 + 一键复制 Scriptable 脚本工具
├── public/
│   ├── resets.json               # 对外公开的实时状态快照
│   └── feed.xml                  # 标准 RSS 订阅源
├── docs/
│   ├── research-sources-and-accounts.md
│   └── implementation-plan.md
└── .github/workflows/
    ├── poll-resets.yml           # 每 10 分钟自动运行采集并 commit 更新 public/resets.json
    └── manual-override.yml       # 人工/Issue 一键录入或修正重置状态
```

---

## 四、分阶段实施路线图

### Phase 1：视觉原型与 iPhone 真机小组件（1–2 天，立即可见效果）
- 制作三家产品简洁高清的 `48×48` PNG 图标并转为 Base64。
- 编写 `widget/scriptable-widget.js`（支持深色/浅色模式自适应、三种状态展示、本地离线缓存、自动判断超过 24h 退回 `idle`）。
- 同步搭建 `web/index.html` 在浏览器中实时模拟 3 种状态（常态 / 待生效 / 24h 内已重置），确认横条比例与颜值后直接拷到你 iPhone 的 Scriptable 上实测。

### Phase 2：云端采集引擎与 AI 语义判别（2–3 天）
- 实现 `collector/` 可插拔适配器：
  - 首选适配器：`twitterapi.io`（或 `socialdata.tools`），按 `since_id` 增量拉取 `watchlist.json` 中的 ~10 个核心账号。
  - 免费辅助适配器：拉取 `aihot.news/api/v1/agent/search?q=重置` 做交叉验证。
- 实现两级过滤防误报：
  1. **本地关键词初筛**（零成本）：命中 `reset`、`limit`、`quota`、`usage`、`bonus`、`credits`、`重置` 等词才放行。
  2. **轻量 LLM 结构化提取**（如 Gemini Flash / DeepSeek，几乎零成本）：输出严格 JSON，剔除吐槽/转发/无关讨论，精准提取 `estimatedAt` 与中文摘要。

### Phase 3：自动化部署与兜底机制（1 天）
- 配置 `.github/workflows/poll-resets.yml`（每 10 分钟运行，变更时自动推送至 `public/resets.json` 并发布到 GitHub Pages）。
- 配置 `.github/workflows/manual-override.yml`（允许你在手机上直接通过 GitHub App 填表单/发 Issue 秒级手动更新某家状态，作为上游 API 异常时的 100% 兜底）。
- 接入可选推送（Bark / Telegram Channel / RSS `feed.xml`）。

### Phase 4：开源打磨与对外发布（1 天）
- 撰写高颜值中英双语 `README.md`（附 iPhone 桌面实拍图、30 秒零配置安装教程、一键订阅链接）。
- 整理传播素材，发布至 GitHub、V2EX、X 与小红书。

---

## 五、关键风险与应对

1. **第三方 X API 偶发波动**：采用适配器模式，随时可一键切换 `twitterapi.io` ↔ `socialdata.tools` ↔ 官方 X API v2，并叠加 `aihot.news` 免费接口 + GitHub Workflow 手动兜底。
2. **推文语义误报（如别人问“什么时候重置”或普通产品更新）**：仅监听白名单核心负责人本人原创/引用推文（排除普通回复），再经 LLM 严格校验“是否为官方宣布的全局重置/福利生效”。
3. **iPhone 小组件刷新延迟**：iOS WidgetKit 后台刷新约 15–30 分钟一次；小组件内部自带本地时间比对（如当前时间已超过 `estimatedAt` 自动从「等待生效」变为「已重置」），同时通过 Bark/Telegram 推送保证分钟级触达。
