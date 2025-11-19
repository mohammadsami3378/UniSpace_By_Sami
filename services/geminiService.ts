import { GoogleGenAI } from "@google/genai";
import { Facility, Booking } from "../types";

// Initialize Gemini
// NOTE: In a real production app, never expose keys on the client.
// We assume process.env.API_KEY is available via build tool.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getSmartSchedulingAdvice = async (
  query: string,
  facilities: Facility[],
  bookings: Booking[]
): Promise<string> => {
  if (!process.env.API_KEY) {
    return "AI Assistant is offline (API Key missing). Please check availability manually.";
  }

  const facilityContext = facilities.map(f => `${f.name} (${f.type}, Cap: ${f.capacity})`).join(', ');
  const bookingContext = bookings
    .filter(b => b.status === 'Approved')
    .map(b => `${b.facilityName} booked on ${b.date} from ${b.startTime} to ${b.endTime}`)
    .join('; ');

  const prompt = `
    You are a smart facility manager assistant for a university.
    
    Context:
    Facilities: ${facilityContext}
    Current Approved Bookings: ${bookingContext}
    
    User Query: "${query}"
    
    Task:
    1. Suggest the best available room based on the user's needs (capacity, type).
    2. Check if the time they might be asking for is free (based on the booking list provided).
    3. Keep the answer concise (max 2-3 sentences).
    4. If they ask a general question about policies, answer professionally.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "I couldn't generate a suggestion right now.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble connecting to the scheduling brain right now.";
  }
};

export const generateAdminInsight = async (
  bookings: Booking[]
): Promise<string> => {
  if (!process.env.API_KEY) return "Analytics unavailable without API Key.";

  const dataSummary = JSON.stringify(bookings.slice(0, 20)); // Limit context size

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze these bookings and give a 1-sentence insight about usage trends (e.g., 'Labs are highly utilized in mornings'): ${dataSummary}`,
    });
    return response.text || "No insights available.";
  } catch (e) {
    return "Could not generate insights.";
  }
}