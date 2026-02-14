
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  analyzeSurroundings: async (imageData?: string) => {
    try {
      const prompt = "Act as an AI security officer for a robot patrol. Analyze the current scene. If you see a person behaving suspiciously or in a restricted area, flag it as an INTRUDER. Respond with a JSON object { 'detected': boolean, 'description': string }.";
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: imageData 
          ? { 
              parts: [
                { text: prompt },
                { inlineData: { data: imageData.split(',')[1], mimeType: 'image/jpeg' } }
              ] 
            }
          : prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      return JSON.parse(response.text);
    } catch (error) {
      console.error("Gemini analysis failed:", error);
      return { detected: false, description: "System idle" };
    }
  },

  sendAlertEmailSimulation: async (users: any[], description: string) => {
    // In a real app, this would call a backend mailer.
    // For now, we simulate the logic.
    console.log(`[ALERT] Sending security notification to ${users.length} users...`);
    users.forEach(u => console.log(`To: ${u.email} | Msg: Intruder detected! ${description}`));
  }
};
