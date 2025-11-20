import { GoogleGenAI, Type, FunctionDeclaration, Schema } from "@google/genai";
import { Place } from "../types";

// Mock Data for the "API"
const MOCK_PLACES: Record<string, Place[]> = {
  "aspen": [
    { name: "Aspen Mountain Ski Resort", rating: 4.8, location: "Aspen, CO" },
    { name: "Snowmass", rating: 4.7, location: "Aspen, CO" }
  ],
  "whistler": [
    { name: "Whistler Blackcomb", rating: 4.9, location: "Whistler, BC" }
  ],
  "chamonix": [
    { name: "Chamonix-Mont-Blanc", rating: 4.6, location: "France" }
  ],
  "default": [
    { name: "Generic Ski Hill", rating: 4.0, location: "Unknown" }
  ]
};

// Tool Definition
const searchPlacesTool: FunctionDeclaration = {
  name: 'searchPlaces',
  description: 'Search for ski resorts or places in a specific location.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      location: {
        type: Type.STRING,
        description: 'The city or region to search for ski resorts (e.g., Aspen, Whistler).',
      },
    },
    required: ['location'],
  },
};

// Helper to simulate API call
export const searchPlacesApi = async (location: string): Promise<Place[]> => {
  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const key = Object.keys(MOCK_PLACES).find(k => location.toLowerCase().includes(k));
  return key ? MOCK_PLACES[key] : MOCK_PLACES['default'];
};

let ai: GoogleGenAI | null = null;

const getAI = () => {
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

export const generateAgentResponse = async (
  prompt: string, 
  history: any[]
) => {
  const aiInstance = getAI();
  
  // Step 1: Initial Request with Tools
  const response = await aiInstance.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
    ],
    config: {
      tools: [{ functionDeclarations: [searchPlacesTool] }],
      systemInstruction: "You are a helpful travel agent assisting with ski trips. You MUST use the `searchPlaces` tool if a location is mentioned to find resorts. Keep responses concise.",
    }
  });

  return response;
};

export const generateFinalResponse = async (
  history: any[],
  functionResponseParts: any[]
) => {
    const aiInstance = getAI();
    
    // Send the function execution result back to the model to get the final text
    const response = await aiInstance.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
            ...history,
            // We need to construct the history correctly for the turn
             // Note: In a real app, you'd maintain the exact chat object or array. 
             // For this demo, we assume the caller handles the 'model' turn with the tool call previously.
             ...functionResponseParts
        ]
    });

    return response;
}
