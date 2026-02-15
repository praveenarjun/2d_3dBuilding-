#!/usr/bin/env node

/**
 * Test Gemini 2.5 API
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const GEMINI_API_KEY = process.env.GOOGLE_AI_API_KEY;

if (!GEMINI_API_KEY) {
    console.error('❌ Error: GOOGLE_AI_API_KEY environment variable is not set.');
    process.exit(1);
}

async function testGemini() {
    console.log('🧪 Testing Gemini 2.5 API Connection...\n');

    try {
        const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        console.log('📡 Sending test request to Gemini 2.5 Flash...');
        const result = await model.generateContent('Hello! Please respond with "OK" if you can read this.');
        const response = await result.response;
        const text = response.text();

        console.log('✅ Gemini API Response:', text);
        console.log('\n🎉 Success! Gemini 2.5 API is working correctly.\n');

        // Test with architectural prompt
        console.log('📡 Testing with architectural prompt...');
        const architecturalResult = await model.generateContent(
            'Describe a modern living room in 2-3 sentences for a 3D rendering.'
        );
        const architecturalResponse = await architecturalResult.response;
        const architecturalText = architecturalResponse.text();

        console.log('✅ Architectural Response:', architecturalText);
        console.log('\n🎉 All tests passed! Ready to process floor plans.\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.log('\n⚠️  Troubleshooting:');
        console.log('   1. Verify API key is correct');
        console.log('   2. Check Gemini API is enabled in Google AI Studio');
        console.log('   3. Ensure you have API access\n');
    }
}

testGemini();
