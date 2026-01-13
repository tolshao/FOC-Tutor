
import { GoogleGenAI } from "@google/genai";
import { SimulationState } from "../types";

const SYSTEM_INSTRUCTION = `
You are an expert professor in Electric Motor Control, specifically Field Oriented Control (FOC). 
Your audience is engineering students. 
You are embedded in a visual simulation app.
Keep answers concise (max 3 sentences) unless asked for detail.
Explain concepts like Clarke Transform, Park Transform, PID loops, SVM, Flux Weakening (Id), and Torque generation (Iq).
Use Markdown for clarity.
Reply in Chinese by default.
`;

export const getGeminiResponse = async (
  prompt: string, 
  simulationState: SimulationState, 
  history: {role: string, parts: {text: string}[]}[]
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY_MISSING");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const context = `
  Current Simulation State:
  - Rotor Speed: ${simulationState.speedRPM} RPM
  - Target Torque Current (Iq): ${simulationState.targetIq.toFixed(2)} A
  - Target Flux Current (Id): ${simulationState.targetId.toFixed(2)} A
  - Electrical Angle: ${(simulationState.electricalAngle * 180 / Math.PI).toFixed(1)}°
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...history,
        {
            role: 'user',
            parts: [{ text: `Context: ${context}\n\nQuestion: ${prompt}` }]
        }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    return response.text || "未能生成有效响应。";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return "连接 AI 导师时出错，请确保环境变量中的 API_KEY 配置正确且有效。";
  }
};
