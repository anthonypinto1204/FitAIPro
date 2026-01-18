
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const createRoutineTool: FunctionDeclaration = {
  name: "propose_routine",
  description: "Suggests a new multi-day workout routine to the user.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: "Name of the routine" },
      description: { type: Type.STRING, description: "Brief overview of the routine goals" },
      days: {
        type: Type.OBJECT,
        description: "Mapping of days to exercise arrays",
        properties: {
          Monday: { type: Type.ARRAY, items: { type: Type.OBJECT } },
          Tuesday: { type: Type.ARRAY, items: { type: Type.OBJECT } },
          Wednesday: { type: Type.ARRAY, items: { type: Type.OBJECT } },
          Thursday: { type: Type.ARRAY, items: { type: Type.OBJECT } },
          Friday: { type: Type.ARRAY, items: { type: Type.OBJECT } },
          Saturday: { type: Type.ARRAY, items: { type: Type.OBJECT } },
          Sunday: { type: Type.ARRAY, items: { type: Type.OBJECT } }
        }
      }
    },
    required: ["name", "description", "days"]
  }
};

const proposeExerciseTool: FunctionDeclaration = {
  name: "propose_exercise",
  description: "Suggests adding a specific exercise to an existing routine.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      exercise: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          muscles: { type: Type.ARRAY, items: { type: Type.STRING } },
          difficulty: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Expert'] },
          instructions: { type: Type.STRING },
          restSeconds: { type: Type.NUMBER },
          sets: { type: Type.NUMBER }
        }
      },
      routineName: { type: Type.STRING, description: "Optional name of the routine to add to" },
      day: { type: Type.STRING, description: "Optional day of the week to add to" }
    },
    required: ["exercise"]
  }
};

export const getAIAdvisorResponse = async (prompt: string, userContext: any) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        role: 'user',
        parts: [{
          text: `
            User Profile: ${JSON.stringify(userContext.user)}
            Recent Food: ${JSON.stringify(userContext.foodLogs.slice(-5))}
            Existing Routines: ${userContext.routines.map((r: any) => r.name).join(', ')}
            
            Instruction: You are a fitness coach. If the user asks for a workout or routine, use the tools provided to propose one. 
            If you propose a routine, it will be added as a new separate plan.
            If you propose a single exercise, the user will be asked where to put it.
            
            User Message: ${prompt}
          `
        }]
      }
    ],
    config: {
      tools: [{ functionDeclarations: [createRoutineTool, proposeExerciseTool] }]
    }
  });

  return {
    text: response.text,
    functionCalls: response.functionCalls
  };
};

export const analyzeFoodImage = async (base64Image: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        { text: 'Analyze this food plate. Estimate the food items, their portions, and approximate calories and macros (protein, carbs, fats). Return a JSON array of objects with keys: name, calories, protein, carbs, fats.' }
      ]
    }
  });
  
  const responseText = response.text?.trim() || '[]';
  const cleanJson = responseText.replace(/```json\s?|```/g, '').trim();
  try {
    return JSON.parse(cleanJson);
  } catch (e) {
    console.error("Failed to parse food analysis JSON:", e);
    return [];
  }
};

export const generateWorkoutRoutine = async (goal: string, level: string, focusMuscles: string[]) => {
  const exerciseSchema = {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      muscles: { type: Type.ARRAY, items: { type: Type.STRING } },
      sets: { type: Type.INTEGER, description: 'Number of sets' },
      reps: { type: Type.STRING, description: 'Reps per set, e.g. "10-12"' },
      restSeconds: { type: Type.INTEGER, description: 'Rest time between sets in seconds' },
      difficulty: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Expert'], description: 'The difficulty rating' },
      instructions: { type: Type.STRING, description: 'Step-by-step instructions separated by dots' },
      videoUrl: { type: Type.STRING, description: 'A placeholder URL for a video guide' }
    },
    required: ['name', 'muscles', 'sets', 'reps', 'restSeconds', 'instructions', 'difficulty']
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Generate a full week workout routine (Monday to Sunday) for someone with goal: ${goal}, experience level: ${level}, and focusing on: ${focusMuscles.join(', ')}. Include 4-6 exercises per day. Each exercise needs sets, reps, restSeconds (default 60-90s), difficulty rating, and step-by-step instructions. Format as JSON.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          days: {
            type: Type.OBJECT,
            properties: {
              Monday: { type: Type.ARRAY, items: exerciseSchema },
              Tuesday: { type: Type.ARRAY, items: exerciseSchema },
              Wednesday: { type: Type.ARRAY, items: exerciseSchema },
              Thursday: { type: Type.ARRAY, items: exerciseSchema },
              Friday: { type: Type.ARRAY, items: exerciseSchema },
              Saturday: { type: Type.ARRAY, items: exerciseSchema },
              Sunday: { type: Type.ARRAY, items: exerciseSchema }
            }
          }
        },
        required: ['name', 'description', 'days']
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

export const searchExerciseDatabase = async (query: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Provide detailed fitness information for the workout/exercise: "${query}". Include the primary muscle groups worked, a difficulty level (Beginner, Intermediate, or Expert), and step-by-step instructions. Also provide a YouTube search link for a guide. Return JSON.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          muscles: { type: Type.ARRAY, items: { type: Type.STRING } },
          difficulty: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Expert'] },
          instructions: { type: Type.STRING },
          videoUrl: { type: Type.STRING }
        },
        required: ['name', 'muscles', 'instructions', 'difficulty']
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

export const searchRestaurantFood = async (restaurantName: string, query: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Act as a nutrition database. Provide nutritional info (calories, protein, carbs, fats) for "${query}" from "${restaurantName}". If not found, estimate based on similar items. Return JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            calories: { type: Type.NUMBER },
            protein: { type: Type.NUMBER },
            carbs: { type: Type.NUMBER },
            fats: { type: Type.NUMBER }
          },
          required: ['name', 'calories', 'protein', 'carbs', 'fats']
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
};
