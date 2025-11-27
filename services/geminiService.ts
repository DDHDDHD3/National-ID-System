import { GoogleGenAI, Type } from "@google/genai";
import { IDCardData } from "../types";

const initGemini = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.error("Gemini API Key is missing");
        return null;
    }
    return new GoogleGenAI({ apiKey });
};

export const scanIDCardImage = async (base64Image: string): Promise<Partial<IDCardData> | null> => {
    const ai = initGemini();
    if (!ai) throw new Error("AI Service unavailable");

    // Clean base64 string if it has prefix
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: "image/jpeg",
                            data: cleanBase64
                        }
                    },
                    {
                        text: "Analyze this ID card image. Extract the following fields accurately: Full Name, ID Number, Date of Birth (YYYY-MM-DD format), Gender (M/F), Country, and Nationality. If a field is not visible, return null for that field."
                    }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        fullName: { type: Type.STRING },
                        idNumber: { type: Type.STRING },
                        dob: { type: Type.STRING },
                        gender: { type: Type.STRING },
                        country: { type: Type.STRING },
                        nationality: { type: Type.STRING }
                    }
                }
            }
        });

        const text = response.text;
        if (!text) return null;
        
        return JSON.parse(text) as Partial<IDCardData>;

    } catch (error) {
        console.error("Gemini Scan Error:", error);
        throw error;
    }
};
