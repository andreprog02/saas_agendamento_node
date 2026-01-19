
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateMarketingDescription(serviceName: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Gere uma descrição curta e atraente para o serviço de salão: "${serviceName}". Máximo 15 palavras. Em português.`,
    });
    return response.text?.trim() || "Serviço de alta qualidade para você.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Um serviço incrível realizado por especialistas.";
  }
}

export async function checkScheduleSummary(bookingsCount: number, revenue: number) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Resuma o desempenho do dia: ${bookingsCount} agendamentos, total de R$ ${revenue}. Seja motivacional e curto.`,
    });
    return response.text?.trim() || "Ótimo trabalho hoje!";
  } catch (error) {
    return "Continue com o bom trabalho!";
  }
}
