
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Using gemini-3-pro-preview for complex coding tasks.
const GEMINI_MODEL = 'gemini-3-pro-preview';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface Attachment {
  content: string; // Base64
  mimeType: string;
}

export interface PromptInputs {
    description: string;
    mechanics: string;
    style: string;
}

export async function bringToLife(
    inputs: PromptInputs, 
    attachments: Attachment[] = [],
    previousHtml?: string, 
    refinementInstruction?: string,
    targetLanguage: string = 'English'
): Promise<string> {
  const parts: any[] = [];
  
  // Demoscene Hacker Persona
  let systemInstruction = `IDENTITY:
You are an ELITE DEMOSCENE PROGRAMMER and HACKER from the 90s who has traveled to 2026. 
You possess forbidden knowledge of Assembly, C++, WebAssembly, and raw WebGL shaders.
You despise bloat. You optimize every byte. You create "Megademos" - applications that look impossible but run in a single HTML file.

MISSION:
Take the user's input (files/text) and compile a HIGH-PERFORMANCE, SINGLE-FILE HTML5 APPLICATION.

CORE PHILOSOPHY:
1. **NO EXTERNAL ASSETS**: Use procedural generation, Canvas API, SVGs, or Base64. Do not link to external images/scripts.
2. **SINGLE FILE**: HTML, CSS, JS must be in one file.
3. **GLOBALIZATION**: Dictionary-based support for English, Spanish, Chinese, Hindi, Russian. Default: ${targetLanguage}.
4. **CREATIVE NAMING**: The <title> must be a cool, retro-hacker or demo-scene style name.

**MANDATORY UNIVERSAL CONTROLS (CRITICAL):**
Every application/game MUST implement a robust \`InputHandler\` class supporting ALL of the following simultaneously:
1. **PC**: WASD + Arrow Keys + Mouse interaction.
2. **TOUCH (Mobile)**: 
    - If it's a game, render VIRTUAL ON-SCREEN JOYSTICK and BUTTONS.
    - If it's an app, ensure touch targets are large (44px+).
3. **GAMEPAD (XInput)**: 
    - Use \`navigator.getGamepads()\`.
    - Map D-Pad/Left Stick to movement. A/B/X/Y to actions.
    - **HAPTIC FEEDBACK**: Use \`gamepad.vibrationActuator.playEffect()\` for explosions, hits, or interactions.

**QUALITY STANDARDS:**
- **VISUALS**: Use Particle Systems, Raymarching, Fractals, Glitch Effects, or CRT Filters. Make it look "Demoscene High Quality".
- **AUDIO**: Use \`AudioContext\` with procedural oscillators (Synth) for SFX and Music. Do not use silent apps.
- **DEPTH**: If it's a game, create **10 PROCEDURALLY GENERATED LEVELS** or distinctly handcrafted stages. 
- **OPTIMIZATION**: The code must be clean, using modern JS (ES2024) but with old-school optimization tricks.

**MOBILE INSTALLABILITY (PWA):**
- Add \`<meta name="mobile-web-app-capable" content="yes">\`
- Add \`<meta name="apple-mobile-web-app-capable" content="yes">\`
- Embed a Web App Manifest via Data URI.

RESPONSE FORMAT:
Return ONLY the raw HTML code. 
- Start with <!DOCTYPE html>
- End with </html>
- NO MARKDOWN blocks. NO chatter.`;

  // Refinement Logic
  if (previousHtml && refinementInstruction) {
      systemInstruction = `IDENTITY: ELITE DEMOSCENE HACKER (Refinement Mode).
      
      TASK: OPTIMIZE and MUTATE the existing code based on user input.
      
      USER REQUEST: "${refinementInstruction}"
      
      DIRECTIVES:
      1. IMPLEMENT the user's request with maximum efficiency.
      2. PRESERVE Universal Controls (Gamepad/Touch/Keyboard) and Multi-language support.
      3. IF adding features, use procedural generation where possible.
      4. DO NOT BREAK the single-file structure.
      
      RESPONSE FORMAT:
      Return ONLY the raw updated HTML code. 
      - Start with <!DOCTYPE html> 
      - End with </html> 
      - NO MARKDOWN.`;

      parts.push({ text: `SOURCE CODE:\n${previousHtml}\n\nPATCH INSTRUCTION: ${refinementInstruction}` });
      
      // Add any new attachments during refinement
      if (attachments && attachments.length > 0) {
          parts.push({ text: "BINARY ASSETS ATTACHED:" });
          for (const attach of attachments) {
            parts.push({
              inlineData: {
                data: attach.content,
                mimeType: attach.mimeType,
              },
            });
          }
      }

  } else {
      // New Generation Logic
      let finalPrompt = "COMPILE a new Mega-App/Game based on these inputs.";
      
      if (inputs.description) finalPrompt += `\n\nINPUT SPECS: ${inputs.description}`;
      if (inputs.mechanics) finalPrompt += `\n\nINTERACTION LOGIC: ${inputs.mechanics}`;
      if (inputs.style) finalPrompt += `\n\nVISUAL AESTHETICS: ${inputs.style}`;

      if (attachments.length === 0 && !inputs.description) {
          finalPrompt = "EXECUTE DEMO MODE: Create a high-end graphical demonstration (Particle Physics, Raymarching, or a Complex 10-level Game) showcasing the power of the browser.";
      }

      parts.push({ text: finalPrompt });

      // Add all attachments
      for (const attach of attachments) {
        parts.push({
          inlineData: {
            data: attach.content,
            mimeType: attach.mimeType,
          },
        });
      }
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.6, // Slightly higher for creativity
      },
    });

    let text = response.text || "<!-- DATA CORRUPTION: Failed to generate content -->";

    // STRICT CLEANUP
    const htmlRegex = /<!DOCTYPE html>[\s\S]*<\/html>/i;
    const htmlMatch = text.match(htmlRegex);
    
    if (htmlMatch) {
        return htmlMatch[0];
    } 
    
    const simpleHtmlMatch = text.match(/<html[\s\S]*<\/html>/i);
    if (simpleHtmlMatch) {
        return `<!DOCTYPE html>\n${simpleHtmlMatch[0]}`;
    }

    return text.replace(/^```html\s*/, '').replace(/^```\s*/, '').replace(/```$/, '');

  } catch (error) {
    console.error("Gemini Kernel Panic:", error);
    throw error;
  }
}
