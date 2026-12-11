# 隐私权政策 · Privacy Policy

**适用产品（Extension）**：搞懂一切（Explain All）  
**Chrome Web Store ID**：`dihjclhoedbokbpoikehejghjkabifhe`  
**最后更新日期（Last Updated）**：2026-12-11

---

## 中文版

感谢使用「搞懂一切」（以下称“本扩展”）。我们非常重视您的隐私与数据安全。本隐私权政策说明了本扩展在使用过程中如何处理与您相关的数据。

### 1. 我们收集与处理的数据

- **用户主动划选的网页文本（即时处理，不留存）**  
  当您在网页上用鼠标划选文本并触发翻译或解释时，本扩展仅在当前操作下读取您选中的这段文本，用于生成中文翻译或解释。本扩展**不会**在后台静默抓取网页内容，**不会**记录或上传您的浏览历史。
- **用户配置与像素伙伴进度（仅存本地）**  
  您在设置页面中填写或选择的配置信息——包括 API Base URL、API Key、模型名称、自定义系统提示词（System Prompt）、请求超时时间、划词触发模式、像素伙伴显示模式、解释口吻以及领养的宠物种类、名称、领养日期和累计划词成长次数——**全部仅保存在您本地浏览器的 `chrome.storage.local` 中**。
- **我们不收集的数据**  
  本扩展不包含任何账号登录系统，不收集个人身份信息（如姓名、手机号、邮箱）、IP 地址、设备指纹、访问历史、行为统计（Analytics）或广告追踪标识。

### 2. 数据用途与第三方 AI 接口传输

- **纯前端直连架构，无开发者中转服务器**  
  当且仅当您主动划词触发解释（或点击「测试连接」「自动拉取模型列表」）时，本扩展会将您选中的文本及您设置的提示词，通过您的浏览器**直接发送至您自己配置的 OpenAI 兼容接口地址**（例如 OpenAI、DeepSeek、硅基流动，或您本机运行的 Ollama / Magpie）。
- **开发者零接触**  
  本扩展开发者**没有**部署任何后台服务器或中转代理，无法也绝不会接收、查看、存储、共享或出售您的 API Key、划词内容或宠物数据。
- **第三方接口隐私**  
  当您配置了外部远程 AI 服务商地址时，发送给该服务商的请求内容将受该服务商自身隐私政策的约束。若您使用本地服务（如 `http://localhost:11434/v1` 或 `http://127.0.0.1:3425/v1`），所有数据均不会离开您的本地设备。

### 3. 扩展权限说明

- **`storage` 权限**：仅用于在您的浏览器本地存储 API 配置、界面偏好及像素阅读伙伴的成长统计。
- **主机权限（`http://*/*`、`https://*/*`）**：用于在您访问网页时支持划词触发解释浮窗，并允许扩展向您自行配置的远程或本地（`localhost` / `127.0.0.1`）OpenAI 兼容接口发送直接请求。

### 4. 数据保留、安全与删除

- 所有配置与成长数据均仅保存于您本地浏览器的扩展存储空间中。
- 您可以随时在扩展设置页修改或清空 API Key 及自定义配置，或直接从浏览器中卸载本扩展以彻底清除全部本地存储数据。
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
- **User Configuration & Pixel Pet Progress (Stored Locally Only)**  
  Settings and preferences you enter—including API Base URL, API Key, model name, custom System Prompt, request timeout, trigger mode, pixel pet display mode, explanation personality, and your adopted pet's species, name, adoption date, and word-count progress—are stored **exclusively inside your local browser via `chrome.storage.local`**.
- **Data We Do Not Collect**  
  The Extension has no user account system and collects **no** personally identifiable information (PII), browsing history, telemetry, analytics, crash logs, or advertising identifiers.

### 2. How Data Is Used & Third-Party AI Endpoints

- **Direct Browser-to-Endpoint Architecture**  
  User-selected text and your system prompt are transmitted **directly** from your browser to the OpenAI-compatible API endpoint that you explicitly configure (such as OpenAI, DeepSeek, SiliconFlow, or local services like Ollama / Magpie).
- **No Developer Backend or Proxy**  
  The developer operates **no** backend server or intermediary proxy and never sees, receives, stores, transfers, or sells your selected text, API keys, or local usage data.
- **Third-Party Providers**  
  If you configure a third-party remote API endpoint, requests sent to that provider are governed by that provider's privacy policy. If you configure a local model server (`localhost` / `127.0.0.1`), no data leaves your device.

### 3. Permissions Justification

- **`storage`**: Used strictly to persist your API settings, preferences, and local pixel pet stats in `chrome.storage.local`.
- **Host permissions (`http://*/*`, `https://*/*`)**: Used to render the in-page explanation card when you select text on webpages, and to allow direct requests to the remote or local OpenAI-compatible API endpoint you configured.

### 4. Data Retention, Security, and Deletion

- All settings and pet growth data remain strictly on your local device.
- You may edit or clear your API key and settings at any time in the Extension's options page, or uninstall the Extension to permanently remove all locally stored data.
- The use of information received from browser APIs adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements.

### 5. Policy Updates & Contact

Any updates to this Privacy Policy will be reflected on this page with an updated "Last Updated" date. For privacy-related questions, please contact the developer:

- Email: `wistbean.bb@gmail.com`
- Repository Issues: https://github.com/wistbean/cool_extension/issues
