
import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    isError: {
      type: Type.BOOLEAN,
      description: "Is there an error in the provided command?",
    },
    explanation: {
      type: Type.STRING,
      description: "A clear, concise explanation of what is wrong with the command. If there is no error, say so.",
    },
    correctedCommand: {
      type: Type.STRING,
      description: "The corrected, single, ready-to-run gcloud command. If the original command was correct, return it as is.",
    },
  },
  required: ["isError", "explanation", "correctedCommand"],
};

export async function fixGcloudCommand(command: string): Promise<AnalysisResult> {
  try {
    const prompt = `
      You are an expert in Google Cloud CLI (gcloud) commands.
      Your task is to analyze the user-provided gcloud command, identify any syntax errors, typos, or structural problems.
      Explain the error in simple, easy-to-understand terms.
      Provide the fully corrected command.
      The output must be in JSON format.

      User's command:
      \`\`\`bash
      ${command}
      \`\`\`
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    const result: AnalysisResult = JSON.parse(jsonText);
    return result;

  } catch (error) {
    console.error("Error analyzing command with Gemini API:", error);
    if (error instanceof Error) {
       throw new Error(`Failed to analyze command: ${error.message}`);
    }
    throw new Error("An unknown error occurred while analyzing the command.");
  }
}
