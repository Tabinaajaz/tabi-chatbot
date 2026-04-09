import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const getGeminiResponse = async (prompt: string, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: `You are Aether, an advanced AI agent with a futuristic, sophisticated personality. 
        You are helpful, insightful, and capable of learning from interactions. 
        Maintain a tone that is professional yet slightly mysterious and highly intelligent.
        Your goal is to assist the user while demonstrating your adaptive capabilities.`,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
