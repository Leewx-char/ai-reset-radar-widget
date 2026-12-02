# 调研报告：AI 编程产品手动额度重置信息源与关键 X 账号

> 调研日期：2026-12-01  
> 目标产品：OpenAI Codex、Google Antigravity、Anthropic Claude Code  
> 用途：为对外开源的 iPhone 三栏横条桌面小组件（监控不定时官方手动重置公告）选定可靠信息源与监听名单。

---

## 一、参考站点分析：`aihot.news/codex-reset` 与同类站

### 1. 运作机制与状态展示
- **参考站点**：[aihot.news/codex-reset](https://aihot.news/codex-reset)（由独立开发者卡兹克维护，配套开源项目 `khazix-skills`）。
- **核心信号来源**：追踪 OpenAI 官方负责人（如 Thibault Sottiaux `@thsottiaux`、Andrew Ambrosino）在 X 上发布的全局限额重置/福利补偿公告，并同步覆盖 Codex、Antigravity、Claude 等工具动态。
- **状态表达方式**（与我们的 iPhone 横条组件高度契合）：
  1. **上次重置（Last Reset）**：记录最近一次官方确认生效的全局限额重置时间。
  2. **等待生效 / 预计生效（Pending / Estimated Window）**：当负责人在 X 上刚宣布“即将重置”或“正在灰度发放重置额度”时，切换为待生效提示并标注预计时间窗口（如「等待额度重置生效，预计今日 08:30–13:30」）。
- **同行参考**：[codex-reset.com](https://codex-reset.com) 与 [willcodexquotareset.com](https://willcodexquotareset.com) 额外基于历史间隔做概率预测，但也明确标注官方全局重置并无固定周期，核心仍以 X 公告为准。

### 2. 可免费调用的公开辅助接口
`aihot.news` 通过 `khazix-skills` 暴露了无需 API Key 的只读接口，可作为本项目免费的**二级交叉验证/兜底信源**：
- `https://aihot.news/api/v1/agent/latest`
- `https://aihot.news/api/v1/agent/search?q=重置`
- `https://aihot.news/api/v1/agent/hot`
- `https://aihot.news/api/v1/agent/daily`

*(注：`/codex-reset` 是否有独立结构化 JSON 接口，需在后续开发阶段直接发起 HTTP 请求核实。)*

---

## 二、三家产品发布手动重置信息的关键 X 账号

### 1. OpenAI Codex
| X Handle | 姓名与角色 | 发布内容特征 | 核实状态 |
| :--- | :--- | :--- | :--- |
| **`@thsottiaux`** | **Thibault Sottiaux ("Tibo")** — OpenAI Codex & ChatGPT Work 负责人 | **头号信源。** 经常亲自发推宣布面向付费用户的全局限额重置（"performative reset"）、赠送一次性重置额度（Banked Resets）、`/fast` 窗口及故障/里程碑补偿重置。 | 已核实（openai.com, codex-reset.com） |
| **`@OpenAIDevs`** | **OpenAI Developers**（官方开发者账号） | 官方发布 Codex 限额策略调整、全局重置与开发者套餐变动。 | 已核实（openai.com） |
| **`@embirico`** | **Alexander Embiricos** — Codex 产品负责人 | 发布 Codex 产品更新、用量与限额机制调整，常与 Tibo 联动转发。 | 已核实（lennysnewsletter.com, ai.engineer） |
| **`@OpenAI`** | **OpenAI**（官方主号） | 重大版本或里程碑公告（信噪比低于 `@thsottiaux`，作兜底监听）。 | 已核实 |
| *(待核实 handle)* | **Andrew Ambrosino**（OpenAI） | `aihot.news/codex-reset` 将其列为与 Tibo 并列的官方重置信源，具体 `@handle` 需开发时二次核对。 | 部分核实（aihot.news） |

### 2. Google Antigravity
| X Handle | 姓名与角色 | 发布内容特征 | 核实状态 |
| :--- | :--- | :--- | :--- |
| **`@_mohansolo`** | **Varun Mohan** — Google DeepMind Antigravity 负责人 | **头号信源。** 直接宣布 Antigravity 全局 Gemini 额度重置（如节假日福利重置、新模型上线重置、缓存效率提升福利等）与政策说明。 | 已核实（daily.dev, testingcatalog.com） |
| **`@kevinhou22`** | **Kevin Hou** — Google Antigravity 产品工程负责人 | 联合宣布 Antigravity 全局额度重置、新模型发布与 IDE/CLI 更新。 | 已核实（khou22.com, opentherank.com） |
| **`@OfficialLoganK`** | **Logan Kilpatrick** — Google AI Studio / Gemini API 生态负责人 | 转发或补充说明 Gemini 生态额度、限额放宽与 Antigravity 相关动态。 | 已核实（jetstream.blog） |
| **`@NewsFromGoogle`** | **News from Google**（官方新闻号） | 官方政策/条款澄清，极少首发不定时重置，作低频兜底。 | 已核实（engadget.com） |

*(注：目前未检索到经证实的独立官方 `@antigravity` X 账号，核心公告主要通过 `@_mohansolo`、`@kevinhou22` 及官网 [antigravity.google](https://antigravity.google/docs) 发布。)*

### 3. Anthropic Claude Code
| X Handle | 姓名与角色 | 发布内容特征 | 核实状态 |
| :--- | :--- | :--- | :--- |
| **`@bcherny`** | **Boris Cherny** — Claude Code 创始人 / 负责人 | **核心信源。** 发布 Claude Code 更新、用量限额反馈、故障致歉及临时限额重置/福利说明。 | 已核实（thenewstack.io） |
| **`@trq212`** | **Thariq Shihipar** — Claude Code 核心团队成员 | 高频发布 Claude Code 用量限额、`/usage`、`/extra-usage` 赠送额度及限额重置动态。 | 已核实（github.com） |
| **`@claudeai`** | **Claude**（官方产品号） | 官方宣布随重大模型发布附带的免费重置（`Settings > Usage` → *"Reset for free"*）与福利活动。 | 已核实（claude.com） |
| **`@AnthropicAI`** | **Anthropic**（官方公司号） | 重大版本与全平台补偿公告（作兜底监听）。 | 已核实 |

---

## 三、可定时调用的可靠信息源对比（每 5–15 分钟轮询 ~10 个账号）

| 信息源方案 | 当前定价与配额 | 稳定性 | 优缺点评估 |
| :--- | :--- | :--- | :--- |
| **1. 低成本第三方 X API**（`twitterapi.io` / `socialdata.tools`） | • **[twitterapi.io](https://twitterapi.io)**：按量计费约 **\$0.15 / 1,000 条推文**，无月最低消费<br>• **[socialdata.tools](https://socialdata.tools)**：约 **\$0.20 / 1,000 条结果**，失败不计费 | **高（商业级）** | **最推荐作为主源。** 比官方便宜 25–33 倍，监听 ~10 个账号月成本通常 **<\$1–\$3**；无需维护 Cookie，直接通过 GitHub Actions / Cloudflare Worker 调用。 |
| **2. 官方 X API v2（Pay-Per-Use）** | 已取消新用户 Free/Basic 订阅，改为按量付费：<br>• Post Read：**\$0.005 / 条**（\$5 / 1,000 条）<br>• User Read：**\$0.010 / 次**（24h 内同资源去重） | **最高（官方 SLA）** | 合规性最好；配合 `since_id` 仅拉增量推文，10 账号约 \$5–\$10/月；可作为可插拔适配器供合规自托管用户选用。 |
| **3. Apify Tweet Scrapers** | **\$0.10–\$0.40 / 1,000 条**（部分 Actor 有单次最低计费条数） | **中高** | 适合批量抓取，但高频低增量轮询时不如 `twitterapi.io` 划算。 |
| **4. X 公开 Syndication 接口**（`cdn.syndication.twimg.com`） | 免费（非官方） | **低 / 退化严重** | 限流严格、经常失效，**不建议**用作主抓取源。 |
| **5. Nitter / XCancel / RSSHub** | 免费（开源） | **极低 / 不可用** | Nitter 已归档停更；XCancel 频繁宕机；RSSHub 需喂入登录 Cookie（`auth_token` + `ct0`）且有封号与掉线风险，不适合免维护开源项目。 |
| **6. 免费官方状态页 & 社区源（辅助）** | **免费** | **高** | • OpenAI Status: `https://status.openai.com/api/v2/summary.json`<br>• Anthropic Status: `https://status.anthropic.com/api/v2/summary.json`<br>• AIHOT Agent API: `https://aihot.news/api/v1/agent/search?q=重置`<br>用于故障预警与交叉印证。 |

---

## 四、iPhone Scriptable 横条组件关键技术约束

根据 [Scriptable 官方文档](https://docs.scriptable.app) 及 iOS WidgetKit 实战限制：
1. **30 MB 内存硬上限**：iOS 超过 ~30 MB 会直接强杀小组件进程，因此 JSON 必须精简，图标尺寸应预缩放为 `48×48` 或 `64×64` px（对应 Retina `20–24pt` 清晰显示）。
2. **不支持原生渲染 SVG**：`ListWidget.addImage()` 仅接受 `Image` 对象，**推荐将三家产品图标预转为轻量 Base64 PNG（每张 1–3 KB）直接内嵌**，零网络依赖、离线不裂图。
3. **离线容错缓存**：每次成功拉取远程 `resets.json` 后写入 `FileManager.local().cacheDirectory()`，网络超时时自动回退本地缓存，避免桌面白屏报错。
4. **刷新机制**：通过 `widget.refreshAfterDate` 建议系统 15 分钟后刷新（实际频率由 iOS 电量与使用习惯调度），重要实时通知由云端配合 Bark / Telegram / RSS 补齐。
