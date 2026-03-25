import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
const SYSTEM_INSTRUCTION =
  "You are an expert early childhood educator and translator.";

function parseJSON<T>(text: string | undefined, fallback: T): T {
  if (!text) return fallback;
  try {
    const clean = text
      .replace(/^```json\n?/, "")
      .replace(/\n?```$/, "")
      .trim();
    return { ...fallback, ...JSON.parse(clean) };
  } catch {
    return fallback;
  }
}

export async function translateParentPlan(
  data: ParentPlanData,
  targetLanguage: string
): Promise<ParentPlanData> {
  const prompt = `Translate the following parent-friendly lesson plan into ${targetLanguage}.
Maintain the exact same JSON structure.
Plan to translate: ${JSON.stringify(data, null, 2)}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          preparation: { type: Type.ARRAY, items: { type: Type.STRING } },
          activities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                instructions: { type: Type.STRING },
              },
              required: ["title", "instructions"],
            },
          },
          expectedOutcomes: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          assessmentTips: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: [
          "preparation",
          "activities",
          "expectedOutcomes",
          "assessmentTips",
        ],
      },
    },
  });

  return parseJSON(response.text, data);
}

export async function answerChildQuestion(
  activityTitle: string,
  activityInstructions: string,
  question: string
): Promise<string> {
  const prompt = `A parent is doing this activity: ${activityTitle} - ${activityInstructions}.
The child asks: "${question}". Provide an age-appropriate answer in the exact same language as the question.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
    config: { systemInstruction: SYSTEM_INSTRUCTION },
  });

  return response.text ?? "No response available.";
}

export interface ParentPlanData {
  preparation: string[];
  activities: { title: string; instructions: string }[];
  expectedOutcomes: string[];
  assessmentTips: string[];
}
