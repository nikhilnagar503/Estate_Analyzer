import { GoogleGenerativeAI } from '@google/generative-ai';

export const geminiFlash = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY!
).getGenerativeModel({ model: 'gemini-3-flash-preview' });
