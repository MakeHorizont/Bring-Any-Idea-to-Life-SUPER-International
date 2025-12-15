# ⚡ Bring Anything to Life (Gemini 3.0 Edition)

<div align="center">

**Convierte bocetos, diagramas e ideas en aplicaciones HTML5 de alto rendimiento al instante.**

[ 🇬🇧 English ](../README.md) | [ **🇪🇸 Español** ](README_ES.md) | [ 🇨🇳 中文 ](README_ZH.md) | [ 🇮🇳 हिन्दी ](README_HI.md) | [ 🇷🇺 Русский ](README_RU.md)

</div>

---

## 🚀 Sobre el Proyecto

**Bring Anything to Life** es una aplicación web de vanguardia impulsada por **Google Gemini 3.0 Pro**. Actúa como un "Hacker de la Demoscene de Élite" del futuro, capaz de tomar cualquier entrada (imágenes, texto, diagramas o ideas vagas) y compilarlas en aplicaciones HTML5 funcionales de un solo archivo.

Ya sea que tengas un boceto en una servilleta de un nivel de juego, una foto de un diagrama en una pizarra, o simplemente una descripción de texto de una interfaz de ciencia ficción, esta IA lo crea utilizando WebGL puro, API de Canvas y generación procedimental.

### ✨ Características Principales

*   **Entrada Multimodal**: Arrastra y suelta imágenes, PDFs, archivos de texto o pega directamente desde tu portapapeles.
*   **Cerebro Gemini 3.0**: Utiliza el último modelo `gemini-3-pro-preview` para razonamiento complejo y codificación.
*   **Persona Hacker**: La IA optimiza el código como un demoscener de los 90: sin activos externos, pura generación procedimental y alto rendimiento.
*   **Vista Previa en Vivo**: Comparación en tiempo real en pantalla dividida entre tu entrada y la aplicación generada.
*   **Refinamiento Iterativo**: Chatea con la IA para ajustar gráficos, mecánicas o dificultad en tiempo real.
*   **Controles Universales**: Implementa automáticamente soporte para Teclado (WASD), Táctil (Joysticks Virtuales) y Gamepads (XInput + Vibración).
*   **Historial de Proyectos**: Control de versiones integrado. Vuelve a versiones anteriores o archiva experimentos antiguos.
*   **Exportar**: Descarga tus creaciones como `.html`, código fuente `.json` o un paquete `.zip`.

## 📦 Instalación y Configuración

1.  **Clonar el repositorio**
    ```bash
    git clone https://github.com/tuusuario/bring-anything-to-life.git
    cd bring-anything-to-life
    ```

2.  **Instalar dependencias**
    ```bash
    npm install
    ```

3.  **Configurar Clave API**
    *   Crea un archivo `.env` en el directorio raíz.
    *   Añade tu clave API de Google Gemini:
    ```env
    API_KEY=tu_clave_api_aqui
    ```

4.  **Iniciar el servidor de desarrollo**
    ```bash
    npm run dev
    ```