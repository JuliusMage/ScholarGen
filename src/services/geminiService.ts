import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedContent, GenerationType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateEducationalContent(
  type: GenerationType,
  material: string,
  prompt: string,
  difficulty: string = "intermediate"
): Promise<GeneratedContent> {
  const model = "gemini-3.1-pro-preview";

  const systemInstruction = `
    You are an expert educator and instructional designer. 
    Your task is to generate high-quality educational materials from the provided source text.
    
    Type requested: ${type}
    Difficulty level: ${difficulty}
    
    Guidelines:
    - If type is 'exam': Generate a rigorous academic assessment. Include exactly 10 questions (6 multiple choice, 4 short answer). Keep questions and answers concise to avoid truncation.
    - If type is 'quiz': Generate exactly 10 varied questions.
    - If type is 'slides': Generate exactly 8 structured slides. Keep bullet points brief and high-impact.
    - If type is 'flashcards': Generate exactly 15 concise front/back sets.
    - For all assessment types, ensure the 'answer' field is always present, even for open-ended questions (as a model/expected answer).
    - IMPORTANT: Strict adherence to these quantity limits is mandatory to ensure the full structured response fits within output limits.
    - SCIENTIFIC ACCURACY: ALWAYS use LaTeX formatting for scientific formulas, chemical structures, and mathematical expressions using $...$ for inline and $$...$$ for block math (e.g., $H_2O$, $\frac{1}{2}$, $E=mc^2$).
    - Always ensure the content is factually accurate based on the source material.
    - Tailor the depth and complexity to the specified difficulty.
    - Return ONLY the raw JSON object.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      type: { type: Type.STRING, description: "The type of content generated" },
      title: { type: Type.STRING, description: "Main title of the resource" },
      description: { type: Type.STRING, description: "A brief description or introduction" },
      metadata: {
        type: Type.OBJECT,
        properties: {
          difficulty: { type: Type.STRING },
          subject: { type: Type.STRING },
          targetAudience: { type: Type.STRING }
        }
      },
      content: {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                answer: { type: Type.STRING },
                explanation: { type: Type.STRING },
                points: { type: Type.NUMBER }
              }
            }
          },
          slides: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                bulletPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                notes: { type: Type.STRING }
              }
            }
          },
          flashcards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING },
                back: { type: Type.STRING }
              }
            }
          }
        }
      }
    },
    required: ["type", "title", "description", "content"]
  };

  const fullPrompt = `
    SOURCE MATERIAL:
    ${material.substring(0, 30000)} // Limit input length to stay within safe range, though Flash can handle more
    
    USER SPECIFICATIONS:
    ${prompt}
    
    Generate the requested ${type} content now.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: fullPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema as any,
      }
    });

    return JSON.parse(response.text || "{}") as GeneratedContent;
  } catch (error) {
    console.error("Error generating content:", error);
    throw error;
  }
}
