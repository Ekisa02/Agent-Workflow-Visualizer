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

// Mock Data for Vector DB (Extensions)
const MOCK_KB: Record<string, string> = {
    "cancellation": "Our standard cancellation policy allows for full refunds up to 48 hours before your check-in date. Peak season bookings require 7 days notice.",
    "policy": "Our standard cancellation policy allows for full refunds up to 48 hours before your check-in date. Peak season bookings require 7 days notice.",
    "equipment": "We recommend renting high-performance gear from our partner 'Powder Pros'. Guests get a 15% discount.",
    "dining": "For a unique experience, try the mountaintop fondue at the Eagle's Nest. Reservations required 2 weeks in advance.",
    "history": "The resort was established in 1965 by two Olympic skiers. It has hosted the Winter Games three times.",
    "default": "I checked our internal knowledge base but couldn't find specific details on that. Please contact support for more info."
};

// Tool Definitions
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

export const searchKnowledgeBaseTool: FunctionDeclaration = {
  name: 'searchKnowledgeBase',
  description: 'Query the internal knowledge base/vector DB for policies, history, equipment advice, or dining recommendations.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: 'Keywords to search for (e.g., cancellation, food, history).',
      },
    },
    required: ['query'],
  },
};

// Helper to simulate API call
export const searchPlacesApi = async (location: string): Promise<Place[]> => {
  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const key = Object.keys(MOCK_PLACES).find(k => location.toLowerCase().includes(k));
  return key ? MOCK_PLACES[key] : MOCK_PLACES['default'];
};

export const searchKnowledgeBaseApi = async (query: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 1200));
    const lower = query.toLowerCase();
    if (lower.includes('cancel') || lower.includes('policy') || lower.includes('refund')) return MOCK_KB['cancellation'];
    if (lower.includes('gear') || lower.includes('equip') || lower.includes('rent')) return MOCK_KB['equipment'];
    if (lower.includes('food') || lower.includes('dinner') || lower.includes('eat')) return MOCK_KB['dining'];
    if (lower.includes('history') || lower.includes('found')) return MOCK_KB['history'];
    return MOCK_KB['default'];
}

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
      tools: [{ functionDeclarations: [searchPlacesTool, searchKnowledgeBaseTool] }],
      systemInstruction: "You are a helpful travel agent assisting with ski trips. Use `searchPlaces` for finding resorts by location. Use `searchKnowledgeBase` for finding specific policies, history, or dining info when asked about details. Keep responses concise.",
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