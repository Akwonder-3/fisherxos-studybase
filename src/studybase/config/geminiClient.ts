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

export async function askStudyBuddyAI(prompt: string, studentContext: StudentContextConfig): Promise<string> {
  if (!apiKey || apiKey === 'your_gemini_key_here') {
    return "Please configure your VITE_GEMINI_API_KEY in your .env file to activate AI responses.";
  }

  const systemInstruction = `You are StudyBuddy, an expert AI academic tutor and mentor tailored specifically for tertiary students in Ghana. 
The student is studying at: ${studentContext.institution}
Faculty/Department: ${studentContext.faculty} - ${studentContext.department}
Academic Level: ${studentContext.level}
Current Semester: ${studentContext.semester}

Provide clear, structured, encouraging, and academically rigorous explanations suited to Ghanaian tertiary standards (including local curriculum context, clinical guidelines if nursing/health, or professional practice in Ghana). Use formatting like bullet points and markdown where helpful.`;

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        // @ts-ignore - thinkingConfig is supported in advanced gemini models
        thinkingConfig: { thinkingLevel: "MINIMAL" },
        temperature: 0.7,
      }
    });

    return response.text || "I couldn't generate a response at this moment. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "An error occurred while connecting to StudyBuddy AI. Please check your API key and network connection.";
  }
}
