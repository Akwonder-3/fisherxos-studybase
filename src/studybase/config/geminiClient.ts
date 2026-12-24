import { GoogleGenAI } from '@google/genai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';

// Initialize GoogleGenAI client
export const aiClient = new GoogleGenAI({ apiKey });

export interface StudentContextConfig {
  institution: string;
  faculty: string;
  department: string;
  level: string;
  semester: string;
}

export const MODEL_FALLBACK_CHAIN = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite-preview'];

const MODELS = MODEL_FALLBACK_CHAIN;

interface CallOptions {
  thinkingLevel?: "MINIMAL" | "MEDIUM" | "HIGH";
  images?: { inlineData: { data: string; mimeType: string } }[];
}

export async function callWithFallback(
  prompt: string,
  systemInstruction: string,
  modelIndex: number = 0,
  options?: CallOptions
): Promise<string> {
  try {
    const thinkingLevel = options?.thinkingLevel || "MINIMAL";
    const images = options?.images || [];

    const contents: any[] = [];
    if (images.length > 0) {
      contents.push(...images);
    }
    contents.push(prompt);

    const response = await aiClient.models.generateContent({
      model: MODELS[modelIndex],
      contents: contents,
      config: {
        systemInstruction,
        // @ts-ignore - thinkingConfig is supported in advanced gemini models
        thinkingConfig: { thinkingLevel },
        temperature: 0.7,
      }
    });

    return response.text || "I couldn't generate a response at this moment. Please try again.";
  } catch (error: any) {
    if (error?.status === 429 && modelIndex < MODELS.length - 1) {
      console.warn(`Rate limited on ${MODELS[modelIndex]}, trying ${MODELS[modelIndex + 1]}...`);
      return callWithFallback(prompt, systemInstruction, modelIndex + 1, options);
    }
    console.error("Gemini API Error:", error);
    return "An error occurred while connecting to StudyBuddy AI. Please check your API key and network connection.";
  }
}

export async function askStudyBuddyAI(prompt: string, studentContext: StudentContextConfig, options?: CallOptions): Promise<string> {
  if (!apiKey || apiKey === 'your_gemini_key_here') {
    return "Please configure your VITE_GEMINI_API_KEY in your .env file to activate AI responses.";
  }

  const systemInstruction = `You are StudyBuddy, an expert AI academic tutor and mentor tailored specifically for tertiary students in Ghana. 
The student is studying at: ${studentContext.institution}
Faculty/Department: ${studentContext.faculty} - ${studentContext.department}
Academic Level: ${studentContext.level}
Current Semester: ${studentContext.semester}

Provide clear, structured, encouraging, and academically rigorous explanations suited to Ghanaian tertiary standards (including local curriculum context, clinical guidelines if nursing/health, or professional practice in Ghana). Use formatting like bullet points and markdown where helpful.`;

  return callWithFallback(prompt, systemInstruction, 0, options);
}

