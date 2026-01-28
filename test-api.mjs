import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error('❌ GEMINI_API_KEY not found in environment variables');
  process.exit(1);
}

console.log('🚀 Testing Gemini API Connection...\n');

const client = new GoogleGenerativeAI(API_KEY);
const model = client.getGenerativeModel({ model: 'gemini-3-flash-preview' });

async function test() {
  try {
    console.log('📡 Sending request to Gemini...');
    const result = await model.generateContent('Hello! Just testing the API connection. Respond briefly.');
    
    console.log('✅ SUCCESS! API is working!\n');
    console.log('Response:');
    console.log(result.response.text());
    console.log('\n✨ Gemini API is ready to use!');
    
  } catch (error) {
    console.error('❌ API Error:', error);
    process.exit(1);
  }
}

test();
