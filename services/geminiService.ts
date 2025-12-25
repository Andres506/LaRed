import { GoogleGenAI } from "@google/genai";
import { SearchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const findPadelCourts = async (location: string): Promise<SearchResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find the best padel clubs or courts in or near ${location}. Return a list with a brief description for each. Focus on rating and facilities.`,
      config: {
        tools: [{ googleMaps: {} }],
        // If we had user lat/long, we would pass it here in toolConfig -> retrievalConfig -> latLng
      },
    });

    const candidate = response.candidates?.[0];
    const groundingChunks = candidate?.groundingMetadata?.groundingChunks || [];
    // Use response.text instead of deep property access
    const text = response.text || "No results found.";

    return {
      text,
      groundingChunks: groundingChunks as any[], // Casting for simplified usage in this demo
    };
  } catch (error) {
    console.error("Error finding courts:", error);
    return {
      text: "Sorry, I couldn't fetch court information at the moment. Please try again later.",
      groundingChunks: [],
    };
  }
};