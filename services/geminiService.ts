import { GoogleGenAI, Type } from "@google/genai";
import { InterviewQuestion, QuestionCategory, TechnicalSolution } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const interviewQuestionSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            question: {
                type: Type.STRING,
                description: 'The interview question.'
            },
            category: {
                type: Type.STRING,
                enum: [QuestionCategory.HR, QuestionCategory.Technical, QuestionCategory.Behavioral],
                description: 'The category of the question.'
            },
            suggestedAnswer: {
                type: Type.STRING,
                description: 'A detailed, well-structured sample answer to the question.'
            }
        },
        required: ['question', 'category', 'suggestedAnswer']
    }
};

const technicalSolutionSchema = {
    type: Type.OBJECT,
    properties: {
        explanation: {
            type: Type.STRING,
            description: 'A clear, step-by-step explanation of the solution, including the approach and any relevant algorithms or data structures.'
        },
        code: {
            type: Type.STRING,
            description: 'The complete, runnable code solution in the specified language.'
        }
    },
    required: ['explanation', 'code']
};

export const generateInterviewQuestions = async (jobRole: string, jobDescription: string): Promise<InterviewQuestion[]> => {
    const systemInstruction = `You are an expert career coach and interview preparer. Your task is to generate a list of 10 relevant interview questions based on the provided job role and description. The questions should be a mix of HR, Behavioral, and Technical types. For each question, provide a high-quality, detailed suggested answer.`;

    const prompt = `
        Job Role: ${jobRole}
        
        Job Description:
        ---
        ${jobDescription}
        ---
        
        Please generate 10 interview questions with answers based on this information.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: interviewQuestionSchema,
                temperature: 0.7,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);

        if (!Array.isArray(parsedData) || parsedData.some(item => !item.question || !item.category || !item.suggestedAnswer)) {
             throw new Error("Invalid data structure received from AI.");
        }
        
        return parsedData as InterviewQuestion[];

    } catch (error) {
        console.error("Error generating interview questions:", error);
        throw new Error("Failed to generate interview questions. The AI may be experiencing high demand. Please try again later.");
    }
};


export const generateTechnicalSolution = async (problem: string, language: string): Promise<TechnicalSolution> => {
    const systemInstruction = `You are a world-class software engineer and expert problem solver. Your task is to provide a clear and concise solution to the given technical problem. You must provide a step-by-step explanation and the complete, runnable code in the specified language.`;
    
    const prompt = `
        Programming Language: ${language}

        Problem Description:
        ---
        ${problem}
        ---

        Please provide a detailed explanation and the complete code solution.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: technicalSolutionSchema,
                temperature: 0.3,
            },
        });

        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);

        if (!parsedData.explanation || !parsedData.code) {
            throw new Error("Invalid data structure received from AI for technical solution.");
        }
        
        return parsedData as TechnicalSolution;

    } catch (error) {
        console.error("Error generating technical solution:", error);
        throw new Error("Failed to generate technical solution. Please check your problem description and try again.");
    }
}
