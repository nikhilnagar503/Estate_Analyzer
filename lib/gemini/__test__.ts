/**
 * Gemini API Connection Test
 * 
 * This file tests the Gemini API connection with a simple prompt.
 * Run with: npx ts-node lib/gemini/__test__.ts
 * 
 * IMPORTANT: You MUST have GEMINI_API_KEY in your .env.local file!
 */

import { geminiFlash } from './client';
import { SYSTEM_PROMPT } from '../agent/system-prompt';

async function testGeminiConnection() {
  console.log('🚀 Starting Gemini API Connection Test...\n');

  // Check if API key is set
  if (!process.env.GEMINI_API_KEY) {
    console.error('❌ ERROR: GEMINI_API_KEY is not set in .env.local');
    console.error('Please add your API key:');
    console.error('  GEMINI_API_KEY=your_key_here\n');
    process.exit(1);
  }

  console.log('✅ API Key detected');
  console.log(`   (${process.env.GEMINI_API_KEY.substring(0, 10)}...)\n`);

  try {
    console.log('📡 Sending test message to Gemini...\n');

    // Simple test message
    const testMessage = 'Hello! I am the Estate Analyzer. Confirm you can understand this message.';

    const response = await geminiFlash.generateContent(testMessage);

    console.log('✅ API Response Received!\n');
    console.log('📝 Response Text:');
    console.log('---');
    console.log(response.response.text());
    console.log('---\n');

    // Test with system prompt
    console.log('🧠 Testing with System Prompt...\n');

    const systemPlusUserMessage = `You are an expert real estate analyst. Briefly describe your role in 1-2 sentences.`;

    const systemResponse = await geminiFlash.generateContent({
      contents: [
        {
          role: 'user',
          parts: [{ text: systemPlusUserMessage }],
        },
      ],
      systemInstruction: SYSTEM_PROMPT,
    });

    console.log('✅ System Prompt Response Received!\n');
    console.log('📝 Agent Response:');
    console.log('---');
    console.log(systemResponse.response.text());
    console.log('---\n');

    console.log('✨ SUCCESS! Gemini API is working correctly.\n');
    console.log('Next steps:');
    console.log('  1. Create function validators (2.5)');
    console.log('  2. Implement agent tools (Day 3)');
    console.log('  3. Build agent orchestrator (Day 4)\n');

  } catch (error) {
    console.error('❌ ERROR: Failed to connect to Gemini API\n');

    if (error instanceof Error) {
      console.error('Error Details:');
      console.error(`  Type: ${error.name}`);
      console.error(`  Message: ${error.message}\n`);

      if (error.message.includes('API_KEY')) {
        console.error('💡 Tip: Check your GEMINI_API_KEY in .env.local');
        console.error('   Get one at: https://aistudio.google.com/app/apikey\n');
      }

      if (error.message.includes('permission') || error.message.includes('unauthorized')) {
        console.error('💡 Tip: Your API key may be invalid or revoked');
        console.error('   Generate a new one at: https://aistudio.google.com/app/apikey\n');
      }

      if (error.message.includes('quota') || error.message.includes('rate')) {
        console.error('💡 Tip: You may have hit API rate limits');
        console.error('   Wait a moment and try again\n');
      }
    }

    console.error('Stack Trace:');
    console.error(error);
    process.exit(1);
  }
}

// Run the test
testGeminiConnection();
