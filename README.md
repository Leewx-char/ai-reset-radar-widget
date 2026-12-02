<div align="center">

# AI Reset Radar

**iPhone 桌面 AI 额度重置监控小组件（Scriptable）**

一眼掌握 **OpenAI Codex**、**Google Antigravity**、**Anthropic Claude** 官方临时额度重置动态

<br />

<img src="assets/preview.jpg" width="480" alt="AI Reset Radar iPhone 桌面中号小组件预览" />

</div>

---

## 这是什么？

OpenAI Codex、Google Antigravity 和 Anthropic Claude 经常由官方负责人在 X 上发布**不定时、临时的免费额度重置**（例如服务波动补偿或节日加赠）。

**AI Reset Radar** 是一个基于免费 iOS 应用 **Scriptable** 的桌面中号横条小组件，帮你把三个平台的官方重置预告与生效状态直接摆在 iPhone 主屏幕上，不用天天刷 X 怕错过白嫖额度。

### 为什么用它？

- **零配置、完全免费**：无需自己搭服务器，无需申请任何 API Key，也不用登录任何账号，装上就能用。
- **极简液态玻璃风格**：三分栏卡片设计，默认白昼液态玻璃主题，也支持暗黑模式；内置高清 3× 图标，断网或弱网也不会出现图标裂图。
- **三色圆点一目了然**：通过右上角状态圆点即可快速分辨「即将生效 / 今日刚重置 / 历史记录」，不破坏桌面观感。
- **点击直达官方原帖**：在桌面点一下小组件即可打开详情列表，查看公告原文摘要与适用人群，并一键跳转到 AIHOT 或官方 X 原帖核实。
- **省流且支持本地时区**：内置本地缓存与 ETag 增量更新，自动按手机系统时区转换显示时间；近 7 天无公告时自动补全最近一次历史重置时间。

---

## 1 分钟安装教程

不需要懂代码，按下面 3 步操作即可在 iPhone 上用起来：

### 第 1 步：安装 Scriptable

在 iPhone 的 **App Store** 中搜索并免费下载 **[Scriptable](https://apps.apple.com/app/scriptable/id1405459188)**。

### 第 2 步：导入小组件脚本

1. 打开本仓库中的单文件脚本：👉 **[`widget/dist/ai-reset-radar.js`](widget/dist/ai-reset-radar.js)**（不习惯看代码文件也可以直接下载纯代码 Word 文档：**[`widget/dist/AI额度重置小组件代码.docx`](widget/dist/AI额度重置小组件代码.docx)**，打开后全选复制即可）。
2. 点击页面右上角的 **Copy / 复制** 按钮，完整复制全部代码。
3. 打开手机上的 **Scriptable** → 点击右上角 **`+`** 新建脚本 → 粘贴刚刚复制的代码。
4. 点击顶部标题栏，将脚本重命名为 **`AI额度重置`**（名字可自定义）。
5. 点击右下角的 **`▶`** 试运行一次：看到 3 个产品的状态列表即说明运行正常，点击列表里的「预览桌面横条小组件」可以先看效果。

### 第 3 步：添加到 iPhone 主屏幕

1. 回到 iPhone 桌面，长按空白处进入编辑模式，点击左上角 **`+`**。
2. 搜索 **Scriptable**，左右滑动选择 **中号（横条 4×2）**，点击「添加小组件」。
3. 长按刚添加到桌面的小组件 → 选择 **编辑小组件（Edit Widget）**，按如下填写：
   - **Script**：选择刚刚创建的 **`AI额度重置`**
   - **When Interacting**：保持 **`Run Script`**（点击小组件可查看公告详情与原帖）
   - **Parameter**：留空即可使用默认样式（如需暗黑主题或更换 Codex 图标，请看下方参数表）
4. 点击桌面空白处保存，完成！

---

## 个性化设置（Parameter 参数）

在「编辑小组件」的 **Parameter** 栏中输入以下参数即可切换外观，多个参数用英文逗号分隔：

| Parameter 参数 | 实际效果 |
| --- | --- |
| *(留空，默认)* | 极简白昼液态玻璃 + OpenAI 经典图标 |
| `dark` | 暗黑液态玻璃风格（自动适配深色桌面） |
| `codex-icon` | 将 Codex 图标切换为蓝紫色 Codex 专属图标 |
| `dark, codex-icon` | 暗黑液态玻璃 + 蓝紫色 Codex 图标 |

---

## 状态与颜色说明

小组件每一栏右上角有一个状态指示点，底部展示对应状态与本地时间：

| 状态圆点 | 常见状态文案 | 含义说明 | 时间示例 |
| --- | --- | --- | --- |
| 🟠 琥珀色 | `等待生效` / `正在生效` / `等待确认` | 近 24 小时内官方已预告即将重置，或正处于生效窗口内 | `预计 12/02 08:00` |
| 🟢 翠绿色 | `今日已重置` / `24h内已重置` / `预计已生效` | 近 24 小时内官方已确认额度重置生效，可以去用额度了 | `14:19 生效` |
| ⚪ 浅灰色 | `上次重置` / `上次预告` | 最近 24 小时暂无新动态，展示上一次历史重置时间 | `11/11 05:59` |
| ⚪ 浅灰色 | `获取失败` / `暂无记录` | 暂时无网络/接口限流，或暂无公开历史记录 | `--` |

---

## 点击小组件能做什么？

点击桌面上的小组件会进入内置详情页，你可以：

- 查看 Codex、Antigravity、Claude 最新公告摘要与适用人群；
- 点击任意一行，选择 **打开 AIHOT 重置监控页** 或 **查看官方 X 原帖**；
- 点击 **预览桌面横条小组件 (Medium)** 实时预览卡片效果；
- 点击 **立即刷新数据** 强制绕过缓存重新同步最新状态。

---

## 常见问题（FAQ）

<details>
<summary><strong>Q1：小组件多久自动刷新一次？</strong></summary>

脚本会向 iOS 请求约每 **15 分钟** 刷新一次，具体后台刷新时机由 iOS 系统根据电量与使用频率自动调度。如果你想立刻看到最新结果，直接点一下桌面小组件，进入后点底部的 **「立即刷新数据」** 即可。

</details>

<details>
<summary><strong>Q2：刚安装好时，某个产品显示「获取失败」或「暂无记录」怎么办？</strong></summary>

当某个产品近 7 天没有新公告时，脚本会自动额外请求一次历史接口来补全「上次重置」时间。如果首次运行时正好遇到网络抖动或接口限流冷却，点击小组件进入详情页并点一次 **「立即刷新数据」** 即可；成功拉取一次后会保存在手机本地缓存，后续即可稳定显示。

</details>

<details>
<summary><strong>Q3：显示的时间是北京时间吗？需要改时区吗？</strong></summary>

不需要手动设置。脚本会自动读取你 iPhone 的系统时区并换算成本地时间（在国内默认即为北京时间）。

</details>

<details>
<summary><strong>Q4：会不会消耗很多流量或泄露账号信息？</strong></summary>

不会。组件仅请求公开的 JSON 状态数据，并启用了 `gzip` 压缩与 `ETag (304)` 缓存机制，每次刷新流量极小；图标也全部内嵌在脚本本地，且全程不涉及任何账号登录或隐私信息采集。

</details>

---

## 开发者说明

<details>
<summary>展开查看源码结构与本地构建/测试命令</summary>

本项目零外部依赖，仅需 Node.js（无需执行 `npm install`）：

```bash
# 将源码与 Base64 图标打包为单文件 widget/dist/ai-reset-radar.js
npm run build

# 运行状态机单元测试与 Scriptable VM 运行时冒烟测试
npm test
```

### 目录结构

```text
assets/
  preview.jpg                 # README 展示用的真机效果预览图
widget/
  src/core.js                 # 纯 JS 状态机、时区格式化与缓存策略
  src/scriptable-ui.js        # Scriptable 液态玻璃组件渲染、本地缓存与详情页
  icons/                      # @lobehub/icons 源图、84px Retina 图标与 Base64 映射
  build.mjs                   # 零依赖单文件打包脚本
  dist/ai-reset-radar.js      # 可直接复制到 iPhone Scriptable 的成品脚本
tests/
  core.test.mjs               # 基于真实 AIHOT 快照的单元测试
  scriptable-smoke.test.mjs   # Scriptable 运行时端到端冒烟测试
docs/
  aihot-openapi-v1.json       # AIHOT 官方 OpenAPI v1 规范快照
```

</details>

---

## 数据来源与致谢

- **数据来源**：[AIHOT](https://aihot.news) 免费公开 REST API（[Codex](https://aihot.news/codex-reset) · [Antigravity](https://aihot.news/antigravity-reset) · [Claude](https://aihot.news/claude-reset)），感谢数字生命卡兹克无私提供数据源。
- **图标来源**：[@lobehub/icons](https://lobehub.com/icons)（内嵌 84×84 Retina PNG）。
- **开源许可**：采用 MIT 协议开源。依据 AIHOT 免费 API 使用条款，本小组件仅限**个人使用与非商业公益开源用途**，由手机端直连官方接口，不提供任何数据镜像或转发服务。
