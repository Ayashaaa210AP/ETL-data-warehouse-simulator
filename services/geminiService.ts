
import { GoogleGenAI, Type } from "@google/genai";
import { Review } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function extractRawData(topic: string): Promise<string> {
    try {
        const prompt = `Generate 8 raw, unstructured customer reviews about ${topic}. 
        Include a mix of positive, negative, and neutral opinions. 
        Vary the length and format. Include some typos or grammatical errors to simulate real-world data. 
        Do not use any special formatting like markdown or JSON. Just plain text.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error in extractRawData:", error);
        throw new Error("Failed to extract data from Gemini API.");
    }
}

export async function transformData(rawData: string): Promise<Review[]> {
    try {
        const prompt = `Analyze the following raw customer reviews and transform them into a structured JSON array. 
        For each review, extract the product name (infer it if not explicitly stated), a numeric rating from 1 to 5, 
        the sentiment ('positive', 'negative', or 'neutral'), and a concise one-sentence summary of the review.

        Here is the raw text:
        ---
        ${rawData}
        ---
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            productName: {
                                type: Type.STRING,
                                description: "The name of the product being reviewed.",
                            },
                            rating: {
                                type: Type.NUMBER,
                                description: "A numeric rating from 1 (worst) to 5 (best).",
                            },
                            sentiment: {
                                type: Type.STRING,
                                description: "The overall sentiment: 'positive', 'negative', or 'neutral'.",
                            },
                            summary: {
                                type: Type.STRING,
                                description: "A one-sentence summary of the review.",
                            },
                        },
                        required: ["productName", "rating", "sentiment", "summary"],
                    },
                },
            },
        });
        
        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);

        // Basic validation
        if (!Array.isArray(parsedData)) {
            throw new Error("Transformed data is not an array.");
        }

        return parsedData as Review[];
    } catch (error) {
        console.error("Error in transformData:", error);
        throw new Error("Failed to transform data with Gemini API.");
    }
}
