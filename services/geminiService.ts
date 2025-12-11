import { GoogleGenAI, Type } from "@google/genai";
import { IssueCategory, Severity } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

interface AIAnalysisResult {
  category: IssueCategory;
  severity: Severity;
  summary: string;
}

export const analyzeIssueWithGemini = async (description: string): Promise<AIAnalysisResult> => {
  if (!apiKey) {
    console.warn("No API Key provided for Gemini");
    // Fallback for demo without key
    return {
      category: IssueCategory.OTHER,
      severity: Severity.MEDIUM,
      summary: "AI analysis unavailable (No API Key).",
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze this civic issue report description: "${description}"`,
      config: {
        systemInstruction: `You are an AI assistant for a smart city issue tracking system. 
        Your goal is to categorize civic issues and estimate their severity based on user descriptions.
        
        Categories:
        - Roads: Potholes, cracks, resurfacing needed.
        - Streetlights: Broken lights, flickering, dark spots.
        - Garbage: Trash piles, missed collection, overflow.
        - Water: Leaks, floods, sewage, quality issues.
        - Other: Anything else.

        Severity:
        - Low: Cosmetic, minor inconvenience, not urgent.
        - Medium: Affects usability, potential hazard if left long.
        - High: Immediate danger, major obstruction, health risk.
        `,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, enum: Object.values(IssueCategory) },
            severity: { type: Type.STRING, enum: Object.values(Severity) },
            summary: { type: Type.STRING, description: "A concise 5-10 word summary for map display" }
          },
          required: ["category", "severity", "summary"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as AIAnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return {
      category: IssueCategory.OTHER,
      severity: Severity.LOW,
      summary: "Could not analyze text automatically.",
    };
  }
};