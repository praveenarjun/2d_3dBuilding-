#!/usr/bin/env node

/**
 * List available Gemini models
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const GEMINI_API_KEY = process.env.GOOGLE_AI_API_KEY;

if (!GEMINI_API_KEY) {
    console.error('❌ Error: GOOGLE_AI_API_KEY environment variable is not set.');
    process.exit(1);
}

async function listModels() {
    console.log('🔍 Checking available Gemini models...\n');

    try {
        const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

        // Try different model names
        const modelsToTry = [
            'gemini-pro',
            'gemini-1.5-pro',
            'gemini-1.5-flash',
            'models/gemini-pro',
            'models/gemini-1.5-pro',
            'models/gemini-1.5-flash',
        ];

        console.log('Testing different model names:\n');

        for (const modelName of modelsToTry) {
            try {
                console.log(`Testing: ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent('Hi');
                const response = await result.response;
                console.log(`✅ ${modelName} - WORKS!`);
                console.log(`   Response: ${response.text().substring(0, 50)}...\n`);
                break; // Found a working model
            } catch (error) {
                console.log(`❌ ${modelName} - Failed: ${error.message.substring(0, 80)}...\n`);
            }
        }

    } catch (error) {
        console.error('Error:', error.message);
    }
}

listModels();
