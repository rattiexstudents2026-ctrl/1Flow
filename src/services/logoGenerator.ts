import { GoogleGenAI } from "@google/genai";

export const generateLogo = async () => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: "A high-quality app icon for a productivity app called '1Flow'. The icon features a navy dark blue background with a subtle shadow. In the center is a cute, brown, potato-shaped mascot (Pou) with large expressive eyes and a small smile. A bright yellow lightning bolt is positioned dynamically next to the mascot, symbolizing speed and focus. The style is modern, clean, and 3D-rendered with soft shadows and a premium feel. Square format, centered composition.",
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      },
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};
