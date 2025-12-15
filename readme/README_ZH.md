# ⚡ Bring Anything to Life (Gemini 3.0 Edition)

<div align="center">

**将草图、图表和想法瞬间转化为高性能 HTML5 应用程序。**

[ 🇬🇧 English ](../README.md) | [ 🇪🇸 Español ](README_ES.md) | [ **🇨🇳 中文** ](README_ZH.md) | [ 🇮🇳 हिन्दी ](README_HI.md) | [ 🇷🇺 Русский ](README_RU.md)

</div>

---

## 🚀 关于本项目

**Bring Anything to Life** 是由 **Google Gemini 3.0 Pro** 驱动的前沿 Web 应用程序。它扮演着来自未来的“精英演示场景黑客”的角色，能够接收任何输入——图像、文本、图表或模糊的想法——并将它们编译成功能齐全的单文件 HTML5 应用程序。

无论你是有一张餐巾纸上的游戏关卡草图、白板图表的照片，还是仅仅是对科幻界面的文字描述，该 AI 都能利用原生 WebGL、Canvas API 和程序化生成技术将其变为现实。

### ✨ 核心功能

*   **多模态输入**：支持拖放图像、PDF、文本文件，或直接从剪贴板粘贴。
*   **Gemini 3.0 大脑**：使用最新的 `gemini-3-pro-preview` 模型进行复杂的推理和编码。
*   **黑客风格**：AI 像 90 年代的演示场景制作者（Demoscener）一样优化代码——无外部资源，纯程序生成，高性能。
*   **实时预览**：在分屏视图中实时比较输入与生成的应用程序。
*   **迭代优化**：与 AI 对话，实时调整图形、机制或难度。
*   **通用控制**：自动实现对键盘 (WASD)、触摸 (虚拟摇杆) 和手柄 (XInput + 震动) 的支持。
*   **项目历史**：内置版本控制。回滚到以前的版本或归档旧的实验。
*   **导出**：将你的创作下载为 `.html`、`.json` 源代码或 `.zip` 包。

## 📦 安装与设置

1.  **克隆仓库**
    ```bash
    git clone https://github.com/yourusername/bring-anything-to-life.git
    cd bring-anything-to-life
    ```

2.  **安装依赖**
    ```bash
    npm install
    ```

3.  **配置 API 密钥**
    *   在根目录下创建一个 `.env` 文件。
    *   添加你的 Google Gemini API 密钥：
    ```env
    API_KEY=你的_api_密钥
    ```

4.  **运行开发服务器**
    ```bash
    npm run dev
    ```