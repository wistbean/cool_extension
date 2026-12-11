<div align="center">

<img src="icons/icon128.png" width="76" height="76" alt="搞懂一切 Explain All 图标" />

# 搞懂一切 · Explain All

**免费开源的 Chrome AI 划词翻译与术语解释插件**  
**自带 API Key（BYOK）· 支持 DeepSeek / OpenAI / 硅基流动 / Ollama 本地大模型 · 零打扰像素伴读宠物**

[![Version](https://img.shields.io/badge/Version-v2.1.0-18181B?style=flat-square)](manifest.json)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-2563EB?style=flat-square)](manifest.json)
[![BYOK / Local LLM](https://img.shields.io/badge/Model-OpenAI%20%7C%20DeepSeek%20%7C%20Ollama%20%7C%20Magpie-0F172A?style=flat-square)](#内置接口预设与本地模型)
[![Privacy Policy](https://img.shields.io/badge/Privacy-Local%20First-16A34A?style=flat-square)](PRIVACY_POLICY.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-18181B?style=flat-square)](LICENSE)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-dihjclhoedbokbpoikehejghjkabifhe-4B5563?style=flat-square)](https://chromewebstore.google.com/detail/dihjclhoedbokbpoikehejghjkabifhe)

<p>
  <a href="#为什么做搞懂一切">痛点解决</a> ·
  <a href="#效果预览">效果预览</a> ·
  <a href="#核心功能详解">核心功能</a> ·
  <a href="#快速安装">快速安装</a> ·
  <a href="#内置接口预设与本地模型">配置与本地模型</a> ·
  <a href="#常见问题-faq">常见问题 FAQ</a> ·
  <a href="#english-overview">English</a>
</p>

![搞懂一切 v2.1.0 Chrome AI 划词翻译与像素伴读](store-assets/promo-marquee-1400x560.png)

</div>

---

## 为什么做「搞懂一切」？

很多开发者、学生和重度网页阅读者在使用划词翻译插件时，都会遇到下面 4 个痛点：

1. **收费套路深、按字数限额**  
   传统浏览器翻译扩展动辄每月数十元会员费，或限制免费调用次数。**搞懂一切**完全免费开源，采用 **BYOK（自带 API Key）** 模式：你可以直接接入几块钱用半年的 **DeepSeek / 硅基流动**，也可以连本机 **Ollama / Magpie** 实现真正零成本、不限次翻译。
2. **只会机械直译，看不懂技术黑话与古文语境**  
   读 PEP 文档、RFC 规范、GitHub Issue、英文报错或古文概念时，直译往往每个字都认识但连起来不懂。本扩展通过 AI 直接给出**流畅中文翻译 + 关键术语拆解 + 白话含义与背景**，真正帮你“搞懂”而非只是“翻译”。
3. **操作繁琐或排版糊成一团**  
   有的插件划完词还要再点一次小图标，有的流式输出直接把 `**加粗**`、`\`代码\`` 原样吐出来满屏乱码。本扩展默认**划选即出浮窗**，支持打字机式流式输出与**完整安全的 Markdown 渲染**（标题、列表、行内代码、代码块），阅读体验干净利落。
4. **隐私顾虑 + 传统桌面宠物太吵太挡视野**  
   担心划词记录和 Key 经过第三方中转服务器？本扩展**无任何后台服务器**，浏览器直连你的接口。同时在 v2.1 中独创了**零打扰像素阅读伙伴**：平时完全隐身，只在划词卡片顶部探出小脑袋陪你查词长大，彻底告别注意力打断。

---

## 与传统划词翻译插件对比

| 对比维度 | 搞懂一切 (Explain All v2.1) | 传统订阅制 / 云端翻译插件 |
| :--- | :--- | :--- |
| **使用成本** | 开源免费，自带 Key（DeepSeek / 硅基流动极低成本）或本地模型完全免费 | 常见按月订阅付费，免费版限制次数或高阶模型 |
| **解释深度** | 翻译 + 关键术语 / 代码逻辑 / 古文出处白话拆解 | 大多仅提供单词释义或生硬整句机翻 |
| **接口自由度** | 兼容任意 OpenAI 格式接口，支持填入 Base URL 后自动拉取 `/models` | 绑定官方后端，无法自定义私有或本地大模型 |
| **阅读排版** | 原生 DOM 安全 Markdown 渲染，支持标题、列表、代码块、自由拖拽与复制 | 常出现裸露 `**` 符号或简陋纯文本 |
| **隐私安全** | 100% 本地 `chrome.storage.local` 存储，浏览器直连接口，无中间服务器 | 数据常经由插件厂商服务器转发或留存日志 |
| **学习正反馈** | 领养专属像素宠物（黑猫/柴犬/小兔/企鹅），每 1,000 词成长一次，平时零打扰 | 纯工具属性，缺少长期积累感 |

---

## 效果预览

| 外文技术文档划词翻译与术语解析 | 古文名句与中文概念白话拆解 |
| :---: | :---: |
| ![外文文档划词翻译](store-assets/01-english-translate-1280x800.png) | ![古文与术语拆解](store-assets/02-chinese-explain-1280x800.png) |
| **长段落连续翻译与 Markdown 结构化排版** | **像素伙伴领养与独立网页设置中心** |
| ![长段划选排版](store-assets/03-long-article-1280x800.png) | ![宠物与设置中心](store-assets/04-pet-and-settings-1280x800.png) |

---

## 核心功能详解

### 1. 划词即懂 · 流式直出与安全排版
- **零点击成本**：默认模式下鼠标划选文字松手即刻弹出卡片并流式输出；经常单纯选中文字复制的用户，也可在设置中切换为「先显示『搞懂它』按钮，点击再翻译」防误触。
- **去重聚焦卡片**：浮窗顶部不重复占行堆砌你刚选中的长段原文，把有限视觉空间全部留给翻译与解释内容；支持标题栏拖拽移动、一键复制结果、中止/重试。
- **Shadow DOM 隔离与安全渲染**：卡片完全隔离在 Shadow DOM 中，不受原网页 CSS 污染；所有 Markdown 元素（`h1-h3`、有序/无序列表、引用、行内代码、代码块、加粗）均通过原生 DOM 节点创建，绝不使用 `innerHTML`。

### 2. 零打扰像素阅读伙伴（v2.1 新增）
- **4 种可领养像素宠物**：在设置页挑选一只专属伙伴——**黑猫（墨丸）**、**柴犬（团子）**、**小兔（雪球）** 或 **企鹅（波波）**，支持自由改名。
- **1,000 词长期养成体系**：只有正式领养后才开始记录每一次划词查词，以 **1,000 词** 为最小成长单位逐步长大，在浮窗探头与工具栏图标中呈现肉眼可见的体型与细节变化：
  - `幼年期`（0+ 词） → `成长期`（1,000+ 词） → `成年期`（3,000+ 词） → `资深伙伴`（10,000+ 词）
- **阅读零打扰设计**：默认「**探头模式**」仅在划词解释卡片弹出时从卡片上方探头互动，平时浏览文章或写代码时**完全隐藏不占屏幕**；喜欢常驻可切至「**角落静默陪伴**」，也可随时「**关闭显示**」。
- **动态像素图标 & 3 种口吻**：领养后浏览器右上角扩展图标同步变为实时像素宠物状态（待机 / 思考中 / 开心完成）；支持切换 **标准**、**毒舌**、**书童** 3 种解释口吻。

### 3. 自由接入任意 AI · 自动拉取模型
- **OpenAI 兼容通吃**：支持所有提供 `/v1/chat/completions`（SSE 流式或 JSON 返回）的服务商与本地推理引擎。
- **自动模型发现**：填入 Base URL 后自动请求 `/models` 并填充可选模型列表，也可手动输入任意模型 ID。
- **独立网页设置中心**：支持浏览器弹窗快速查看宠物与修改设置，也可一键打开全屏网页版设置页，自定义 **System Prompt**、请求超时时间（`5–180` 秒）与一键「测试连接」。

---

## 适用人群与高频场景

- **程序员 / 技术开发者**：刷 GitHub README、Python PEP、RFC、英文官方 API 文档、Stack Overflow 或命令行报错时，划词直接翻译并解释关键概念。
- **科研 / 高校学生**：阅读 arXiv 英文论文、Wikipedia 专业词条或陌生学术名词，流式拆解长难句结构与术语含义。
- **中文深度阅读者**：遇到文言文、古诗词、财经名词、法律条款，一划即出白话译文与背景出处。
- **隐私敏感 / 离线办公用户**：配合本地 **Ollama** 或 **Magpie** 运行开源大模型，全程断网或内网环境使用，数据不出本机。

---

## 快速安装

### 方式一：Chrome 网上应用店（推荐）
- 扩展 ID：`dihjclhoedbokbpoikehejghjkabifhe`
- 商店直达：https://chromewebstore.google.com/detail/dihjclhoedbokbpoikehejghjkabifhe （审核上架中，若暂未开放请使用下方方式二本地加载）

### 方式二：Chrome / Edge 本地加载源码（1 分钟上手）
1. 克隆本仓库或点击页面右上角 `Code -> Download ZIP` 并解压：
   ```bash
   git clone https://github.com/wistbean/cool_extension.git
   ```
2. 打开 Chrome 或 Edge 浏览器，访问 `chrome://extensions/`（Edge 可访问 `edge://extensions/`）。
3. 打开右上角 **开发者模式（Developer mode）** 开关。
4. 点击 **加载已解压的扩展程序（Load unpacked）**，选择本项目的根目录文件夹（包含 `manifest.json` 的目录）。
5. 点击浏览器右上角「搞懂一切」图标，填入你的 API Key 或选择本地模型，点击「保存配置」并「测试连接」即可使用。

---

## 内置接口预设与本地模型

| 预设名称 | 默认 Base URL | 默认模型 | API Key | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| **OpenAI** | `https://api.openai.com/v1` | `gpt-4o-mini` | 必填 | 官方或标准中转站 |
| **DeepSeek** | `https://api.deepseek.com/v1` | `deepseek-chat` | 必填 | 高性价比中文翻译与解释 |
| **硅基流动** | `https://api.siliconflow.cn/v1` | `Qwen/Qwen2.5-7B-Instruct` | 必填 | 国内直连多款开源模型 |
| **Ollama (本地)** | `http://localhost:11434/v1` | `qwen2.5:7b` | 可留空 | 本机零费用离线运行 |
| **Magpie (本地)** | `http://127.0.0.1:3425/v1` | 自动拉取或手填 | 可留空 | 本地 Magpie 服务一键直连 |

---

## 常见问题 FAQ

<details>
<summary><strong>1. 如何实现零成本免费翻译，或低成本接入 DeepSeek / 本地 Ollama？</strong></summary>

- **低成本云端**：打开设置页点击「DeepSeek」或「硅基流动」预设，填入你自己申请的 API Key 即可，通常几元即可支撑数千次划词翻译。
- **完全免费离线**：在本机安装 Ollama 并拉取模型（如 `ollama run qwen2.5:7b`），在插件设置页选择「Ollama (本地)」预设，**API Key 留空**即可使用（若遇浏览器 CORS 拦截，请确保环境变量设置 `OLLAMA_ORIGINS=*` 后重启 Ollama）。

</details>

<details>
<summary><strong>2. 划词太灵敏、每次选文字复制都弹窗怎么办？</strong></summary>

打开设置页，在「划词触发模式」中将默认的 **划词后直接弹出翻译窗** 切换为 **先显示「搞懂它」按钮，点击再翻译** 并保存，即可避免误触，同时支持自由复制文本。

</details>

<details>
<summary><strong>3. 像素宠物会不会在看文章或写代码时挡住屏幕？</strong></summary>

不会。默认「**探头模式**」下宠物平时完全不渲染在网页上，只有当你划词触发翻译浮窗时，才会趴在卡片顶部陪你查词；你也可以在设置页切为「角落静默陪伴」或随时选「关闭显示」。

</details>

<details>
<summary><strong>4. 我的 API Key 和网页划词内容安全吗？会经过第三方服务器吗？</strong></summary>

不会经过任何开发者服务器。你的 API Key、提示词、宠物进度均只保存在本地浏览器的 `chrome.storage.local`；每次划词只由浏览器直接请求你配置的目标接口地址（本地模型全程不离开本机）。完整声明见 [隐私权政策](PRIVACY_POLICY.md)。

</details>

---

## 项目结构

```text
cool-extension/
├── manifest.json          # Manifest V3 扩展清单与权限声明
├── shared.js              # 接口配置校验、SSE/Markdown 解析、像素宠物矩阵与成长系统
├── background.js          # Service Worker：流式请求、模型探测、喂养计数与像素图标绘制
├── popup.html             # 双模式响应式设置页与极简像素宠物卡片（弹窗 / 独立标签页）
├── popup.js               # 设置页交互逻辑、领养流程、模型自动拉取与连通测试
├── scripts/
│   └── content.js         # Shadow DOM 划词浮窗、安全 Markdown 渲染与页面探头宠物
├── icons/                 # 黑曜石风格扩展图标（16 / 32 / 48 / 128）
├── store-assets/          # 商店展示截图与宣传图素材
└── PRIVACY_POLICY.md      # 中英文双语隐私权政策（Chrome Web Store 合规页面）
```

---

## 更新日志

### v2.1.0
- **新增**：零打扰像素阅读伙伴系统（黑猫 / 柴犬 / 小兔 / 企鹅 4 种领养、自定义名字、1,000 词成长里程碑、工具栏像素动态图标、探头 / 角落 / 关闭模式）。
- **新增**：标准 / 毒舌 / 书童 3 种解释风格口吻切换。

### v2.0.0
- **重构**：从 v1.1.1 固定后端迁移至 Manifest V3 + 任意 OpenAI 兼容接口架构。
- **新增**：Shadow DOM 页内流式翻译浮窗、Markdown 安全渲染、划词默认直出弹窗、Base URL 自动拉取模型列表、`Magpie (本地)` 预设、独立标签页设置中心与新版黑曜石应用图标。

---

## 隐私说明

- `storage`：仅在浏览器本地保存你的 API 配置、界面偏好与像素宠物成长进度。
- `http://*/*`、`https://*/*`：用于在任意网页划词，并向你自行配置的远程或本地模型接口发起直连请求。
- 详情请参阅：[隐私权政策 / Privacy Policy](PRIVACY_POLICY.md)

---

## English Overview

**Explain All (搞懂一切)** is an open-source, privacy-first **Chrome extension (Manifest V3)** for instant **AI webpage text translation and concept explanation** via BYOK (Bring Your Own Key) or local LLMs.

- **Instant Streaming & Clean Markdown**: Highlight any foreign sentence, code snippet, technical doc, or unfamiliar concept on any webpage to get a streaming explanation rendered safely with headings, lists, bold emphasis, and code blocks in an isolated Shadow DOM card.
- **Any OpenAI-Compatible API & Local LLM**: Built-in presets for **OpenAI**, **DeepSeek**, **SiliconFlow**, **Ollama (local)**, and **Magpie (local)**, with automatic `/models` discovery from your Base URL, custom System Prompt, and configurable timeouts.
- **Distraction-Free Pixel Reading Pet (v2.1)**: Adopt one pixel companion (Cat, Shiba, Bunny, or Penguin) that grows every **1,000 words** (`Baby → Young → Adult → Veteran`)—quietly peeking only from the top of the translation card by default so it never interrupts reading.
- **100% Local & Direct**: No account, no tracking, no proxy server. Keys and pet progress live strictly in `chrome.storage.local`. See [PRIVACY_POLICY.md](PRIVACY_POLICY.md).

---

## License

本项目基于 [MIT License](LICENSE) 开源发布。
