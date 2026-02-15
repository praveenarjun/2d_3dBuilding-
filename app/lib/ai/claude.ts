// Claude AI client for floor plan analysis

import Anthropic from '@anthropic-ai/sdk';
import type { FloorPlanAnalysis } from '../../types';


// Validate API key
const apiKey = import.meta.env.ANTHROPIC_API_KEY || '';
const isValidApiKey = apiKey && apiKey !== 'your-claude-api-key-here' && apiKey.length > 10;

const client = new Anthropic({
    apiKey: apiKey,
    dangerouslyAllowBrowser: true, // For client-side usage
});

const ANALYSIS_PROMPT = `You are an expert architectural analyst. Analyze this floor plan image and extract detailed information.

Please provide a JSON response with the following structure:
{
  "rooms": [
    {
      "type": "living room" | "bedroom" | "kitchen" | "bathroom" | "dining room" | "office" | "hallway" | etc.,
      "dimensions": {
        "width": number (in feet),
        "length": number (in feet)
      },
      "position": {
        "x": number (relative position),
        "y": number (relative position)
      },
      "features": ["window", "door", "closet", etc.]
    }
  ],
  "dimensions": {
    "width": number (total width in feet),
    "height": number (total height in feet),
    "unit": "feet"
  },
  "style": "modern" | "traditional" | "contemporary" | etc.,
  "features": ["open floor plan", "multiple bathrooms", etc.]
}

Be as accurate as possible based on the floor plan. If you cannot determine exact measurements, provide reasonable estimates based on typical room sizes.`;

/**
 * Analyze a floor plan image using Claude
 */
export async function analyzeFloorPlan(imageData: string): Promise<FloorPlanAnalysis> {
    // Validate API key before making request
    if (!isValidApiKey) {
        throw new Error('Invalid or missing ANTHROPIC_API_KEY. Please set a valid Claude API key in your .env file.');
    }

    try {
        // Convert base64 to proper format if needed
        const base64Data = imageData.startsWith('data:')
            ? imageData.split(',')[1]
            : imageData;

        const response = await client.messages.create({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 2048,
            messages: [
                {
                    role: 'user',
                    content: [
                        {
                            type: 'image',
                            source: {
                                type: 'base64',
                                media_type: 'image/png',
                                data: base64Data,
                            },
                        },
                        {
                            type: 'text',
                            text: ANALYSIS_PROMPT,
                        },
                    ],
                },
            ],
        });

        // Extract the text content
        const textContent = response.content.find(block => block.type === 'text');
        if (!textContent || textContent.type !== 'text') {
            throw new Error('No text response from Claude');
        }

        // Parse JSON from response
        const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('Could not extract JSON from Claude response');
        }

        const analysis: FloorPlanAnalysis = JSON.parse(jsonMatch[0]);
        return analysis;
    } catch (error) {
        console.error('Error analyzing floor plan with Claude:', error);
        throw new Error(`Floor plan analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Test Claude API connection
 */
export async function testClaudeConnection(): Promise<boolean> {
    // Check API key validity
    if (!isValidApiKey) {
        console.error('Invalid or missing ANTHROPIC_API_KEY');
        return false;
    }

    try {
        const response = await client.messages.create({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 100,
            messages: [
                {
                    role: 'user',
                    content: 'Hello! Please respond with "OK" if you can read this.',
                },
            ],
        });

        return response.content.length > 0;
    } catch (error) {
        console.error('Claude API test failed:', error);
        return false;
    }
}
