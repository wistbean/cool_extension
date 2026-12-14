# 隐私权政策 · Privacy Policy

**适用产品（Extension）**：搞懂一切（Explain All）  
**Chrome Web Store ID**：`dihjclhoedbokbpoikehejghjkabifhe`  
**最后更新日期（Last Updated）**：2026-12-14

---

## 中文版

感谢使用「搞懂一切」（以下称“本扩展”）。我们非常重视您的隐私与数据安全。本隐私权政策说明了本扩展在使用过程中如何处理与您相关的数据。

### 1. 我们收集与处理的数据

- **用户主动划选的网页文本（即时处理，不留存）**  
  当您在网页上用鼠标划选文本并触发翻译或解释时，本扩展仅在当前操作下读取您选中的这段文本，用于生成中文翻译或解释。本扩展**不会**在后台静默抓取网页内容，**不会**记录或上传您的浏览历史。
- **用户主动发起的侧边栏网页任务内容（按需处理，密码自动脱敏）**  
  仅当您主动在侧边栏向像素宠物助手下达指令（例如整理当前网页、筛选或跨页检索信息）时，本扩展才会按需读取当前活动标签页的标题、网址、可见页面正文及交互元素结构，用以协助完成您指定的操作。网页中的密码输入框内容（`type="password"`）会自动脱敏为 `[protected]`，**不会**被读取或发送给任何模型接口。遇到提交、支付、删除等高危操作时（默认“审慎确认”模式下），会先在界面中明确征求您的同意。
- **用户主动上传或粘贴的图片与文本附件（即时传输，不持久化图片本体）**  
  当您在侧边栏点击 `+` 上传、拖拽或粘贴截图与文本/代码文件时，图片会在本地压缩后与您输入的指令一同直连发送至您自己配置的 AI 接口（若模型支持多模态）。本地历史会话记录仅保留附件类型与文件名摘要（`kind` 与 `name`），**不会**在本地持久化保存图片原始 Base64 数据。
- **用户配置、像素伙伴进度与本地对话历史（仅存本地）**  
  您在设置页面与侧边栏填写或产生的数据——包括 API Base URL、API Key、模型名称、自定义模型列表、自定义系统提示词（System Prompt）、请求超时时间、划词触发模式、像素伙伴显示模式、解释口吻、操作权限模式（只读/审慎/自动）、领养的宠物种类/名称/成长统计，以及侧边栏历史对话记录——**全部仅保存在您本地浏览器的 `chrome.storage.local` 中**。
- **我们不收集的数据**  
  本扩展不包含任何账号登录系统，不收集个人身份信息（如姓名、手机号、邮箱）、IP 地址、设备指纹、浏览历史、行为统计（Analytics）或广告追踪标识。

### 2. 数据用途与第三方 AI 接口传输

- **纯前端直连架构，无开发者中转服务器**  
  当且仅当您主动划词触发解释、测试接口连接、拉取模型列表或在侧边栏发送指令时，本扩展才会将相关请求内容通过您的浏览器**直接发送至您自己配置的 OpenAI 兼容接口地址**（例如 OpenAI、DeepSeek、硅基流动，或您本机运行的 Ollama / Magpie）。
- **开发者零接触，不使用任何远程代码**  
  本扩展开发者**没有**部署任何后台服务器或中转代理，无法也绝不会接收、查看、存储、共享或出售您的 API Key、划词内容、附件、网页任务数据或宠物进度；扩展亦**不加载或执行**任何远程代码。
- **第三方接口隐私**  
  当您配置了外部远程 AI 服务商地址时，发送给该服务商的请求内容将受该服务商自身隐私政策的约束。若您使用本地服务（如 `http://localhost:11434/v1` 或 `http://127.0.0.1:3425/v1`），所有数据均不会离开您的本地设备。

### 3. 扩展权限说明

- **`storage` 权限**：仅用于在您的浏览器本地存储 API 配置、界面偏好、操作权限选择、侧边栏历史对话记录及像素伙伴的成长统计。
- **`sidePanel` 权限**：用于在浏览器右侧打开并展示宠物对话与网页多步任务侧边栏界面（`sidepanel.html`），支持指令对话、附件上传、权限切换及历史会话管理。
- **`tabs` 权限**：用于在侧边栏展示当前活动标签页的标题与域名、识别受限内置页、在独立的设置页打开扩展选项，以及在用户明确指令下执行网页跳转或返回上一页。
- **`scripting` 权限**：仅在用户主动触发网页操作任务、且目标已打开页面尚未注入内容脚本时，按需注入扩展本地打包的脚本文件（`shared.js`、`scripts/content.js`）以读取交互元素并执行用户授权的操作；不加载任何远程脚本。
- **主机权限（`http://*/*`、`https://*/*`）**：用于在您访问网页时支持划词解释浮窗与用户授权的网页交互操作，并允许扩展向您自行配置的远程或本地（`localhost` / `127.0.0.1`）OpenAI 兼容接口发送直接请求。

### 4. 数据保留、安全与删除

- 所有配置、对话历史与宠物成长数据均仅保存于您本地浏览器的扩展存储空间中。
- 您可以随时在侧边栏历史会话抽屉中删除单条记录或一键清空全部对话，在设置页修改或清空 API Key 及自定义配置，或直接从浏览器中卸载本扩展以彻底清除全部本地存储数据。
- 本扩展对浏览器 API 所获取信息的使用严格遵守《Chrome 网上应用店用户数据政策》，包括「有限使用（Limited Use）」要求。

### 5. 政策更新与联系方式

如本隐私权政策有更新，我们将同步更新本页面顶部的「最后更新日期」。如对本政策或数据隐私有任何疑问，请通过以下方式联系开发者：

- 邮箱：`wistbean.bb@gmail.com`
- 项目主页与 Issue 反馈：https://github.com/wistbean/cool_extension/issues

---

## English Version

Thank you for using **搞懂一切 (Explain All)** ("the Extension"). Protecting your privacy is a core principle of this Extension. This Privacy Policy explains how data is handled when you use the Extension.

### 1. Data We Collect and Process

- **User-Selected Webpage Text (Processed On-Demand Only)**  
  Only when you actively select text on a webpage to trigger translation or explanation (or click retry), the Extension reads the selected text solely to send it to your configured AI endpoint and display the result. The Extension does **not** scrape pages in the background and does **not** collect or track your browsing history.
- **User-Initiated Side Panel Webpage Tasks (On-Demand Only, Password Fields Masked)**  
  Only when you explicitly submit a task to the Side Panel pet assistant, the Extension reads the active tab's title, URL, visible text, and interactive element structure to carry out your instructions. Password input fields (`type="password"`) are automatically masked as `[protected]` and never transmitted. Sensitive actions (such as submit, payment, or deletion) require your explicit confirmation under the default "Review" permission mode.
- **User-Attached Images & Text/Code Files (Transmitted On-Demand, No Persisted Image Blobs)**  
  Images (compressed locally in browser) and text/code files that you upload, drag-and-drop, or paste in the Side Panel are sent directly to your configured AI endpoint solely for that prompt. Local session history saves only lightweight metadata (`kind` and `name`), never raw image Base64 data.
- **User Settings, Pet Progress & Conversation History (Stored Locally Only)**  
  Settings and local data—including API Base URL, API Key, model name, custom model list, custom System Prompt, request timeout, trigger mode, pixel pet display mode, explanation personality, webpage permission mode, adopted pet species/name/stats, and Side Panel conversation history—are stored **exclusively inside your local browser via `chrome.storage.local`**.
- **Data We Do Not Collect**  
  The Extension has no user account system and collects **no** personally identifiable information (PII), browsing history, telemetry, analytics, crash logs, or advertising identifiers.

### 2. How Data Is Used & Third-Party AI Endpoints

- **Direct Browser-to-Endpoint Architecture**  
  Selected text, Side Panel prompts, attachments, and model-discovery requests are transmitted **directly** from your browser to the OpenAI-compatible API endpoint that you explicitly configure (such as OpenAI, DeepSeek, SiliconFlow, or local services like Ollama / Magpie).
- **No Developer Backend & No Remote Code**  
  The developer operates **no** backend server or intermediary proxy and never sees, receives, stores, transfers, or sells your API keys, selected text, attachments, or local usage data. The Extension does **not** load or execute any remote code.
- **Third-Party Providers**  
  If you configure a third-party remote API endpoint, requests sent to that provider are governed by that provider's privacy policy. If you configure a local model server (`localhost` / `127.0.0.1`), no data leaves your device.

### 3. Permissions Justification

- **`storage`**: Used strictly to persist your API settings, preferences, permission mode, Side Panel conversation history, and local pixel pet stats in `chrome.storage.local`.
- **`sidePanel`**: Used to render the Extension's companion AI pet chat and webpage assistant in Chrome's Side Panel (`sidepanel.html`), enabling multi-step tasks, file/image attachments, permission controls, and conversation history management.
- **`tabs`**: Used to display the active tab's title and hostname in the Side Panel, detect restricted browser pages, perform user-requested navigation or back actions during webpage tasks, and open the Extension's options page in a tab.
- **`scripting`**: Used solely to inject locally bundled content scripts (`shared.js` and `scripts/content.js`) on demand when the user explicitly initiates a webpage task on an already-open tab where content scripts are not yet active; no remote code is ever loaded or executed.
- **Host permissions (`http://*/*`, `https://*/*`)**: Used to render the in-page explanation card and execute user-authorized actions on webpages, and to allow direct requests to the remote or local OpenAI-compatible API endpoint you configured.

### 4. Data Retention, Security, and Deletion

- All settings, conversation history, and pet growth data remain strictly on your local device.
- You may delete individual or all conversations from the Side Panel history drawer, edit or clear your API key and settings at any time in the Extension's options page, or uninstall the Extension to permanently remove all locally stored data.
- The use of information received from browser APIs adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements.

### 5. Policy Updates & Contact

Any updates to this Privacy Policy will be reflected on this page with an updated "Last Updated" date. For privacy-related questions, please contact the developer:

- Email: `wistbean.bb@gmail.com`
- Repository Issues: https://github.com/wistbean/cool_extension/issues
