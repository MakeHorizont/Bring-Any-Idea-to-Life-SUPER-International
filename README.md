# ⚡ Bring Anything to Life (Gemini 3.0 Edition)

<div align="center">

**Turn sketches, diagrams, and ideas into high-performance HTML5 apps instantly.**

[ **🇬🇧 English** ](README.md) | [ 🇪🇸 Español ](readme/README_ES.md) | [ 🇨🇳 中文 ](readme/README_ZH.md) | [ 🇮🇳 हिन्दी ](readme/README_HI.md) | [ 🇷🇺 Русский ](readme/README_RU.md)

</div>

---

## 🚀 About The Project

**Bring Anything to Life** is a cutting-edge web application powered by **Google Gemini 3.0 Pro**. It acts as an "Elite Demoscene Hacker" from the future, capable of taking any input—images, text, diagrams, or vague ideas—and compiling them into fully functional, single-file HTML5 applications.

Whether you have a napkin sketch of a game level, a photo of a whiteboard diagram, or just a text description of a sci-fi interface, this AI creates it using raw WebGL, Canvas API, and procedural generation.

### ✨ Key Features

*   **Multimodal Input**: Drag & drop images, PDFs, text files, or paste directly from your clipboard.
*   **Gemini 3.0 Brain**: Uses the latest `gemini-3-pro-preview` model for complex reasoning and coding.
*   **Hacker Persona**: The AI optimizes code like a 90s demoscener—no external assets, pure procedural generation, and high performance.
*   **Live Preview**: Real-time split-screen comparison between your input and the generated app.
*   **Iterative Refinement**: Chat with the AI to tweak graphics, mechanics, or difficulty in real-time.
*   **Universal Controls**: Automatically implements support for Keyboard (WASD), Touch (Virtual Joysticks), and Gamepads (XInput + Rumble).
*   **Project History**: Version control built-in. Rollback to previous versions or archive old experiments.
*   **Export**: Download your creations as `.html`, `.json` source, or a `.zip` package.

## 🛠️ Tech Stack

*   **Frontend**: React 19, Vite, TypeScript, Tailwind CSS
*   **AI**: Google GenAI SDK (`@google/genai`)
*   **UI Components**: Heroicons
*   **Rendering**: PDF.js (for previewing documents)

## 📦 Installation & Setup

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/bring-anything-to-life.git
    cd bring-anything-to-life
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure API Key**
    *   Create a `.env` file in the root directory.
    *   Add your Google Gemini API key:
    ```env
    API_KEY=your_actual_api_key_here
    ```

4.  **Run the development server**
    ```bash
    npm run dev
    ```

## 🎮 Usage

1.  **Initial Screen**: Type a description (e.g., "A raymarching fractal viewer") or drag an image (e.g., a sketch of a game).
2.  **Generation**: The "Hacker" AI will compile a single-file app.
3.  **Preview**: Interact with the result in the right panel.
4.  **Refine**: Use the bottom input bar to ask for changes (e.g., "Make the enemies move faster", "Add CRT scanline effects").
5.  **Export**: Click the HTML or ZIP button to save your creation locally.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

Distributed under the Apache 2.0 License. See `LICENSE` for more information.