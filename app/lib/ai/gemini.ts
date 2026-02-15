// Gemini AI client for 3D render generation

import { GoogleGenerativeAI } from '@google/generative-ai';
import type { FloorPlanAnalysis, RenderResult, ProjectSettings, Room } from '../../types';

// Validate API key
const apiKey = import.meta.env.GOOGLE_AI_API_KEY || '';
const isValidApiKey = apiKey && apiKey !== 'your-google-api-key-here' && apiKey.length > 10;

const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Generate a 3D render prompt based on floor plan analysis
 * ROOMIFY_RENDER_PROMPT: Converts 2D floor plans into photorealistic top-down 3D renders
 */
function generateRenderPrompt(analysis: FloorPlanAnalysis, settings: ProjectSettings): string {
    const { style, lighting } = settings;

    const roomDescriptions = analysis.rooms
        .map((room: Room) => `${room.type} (${room.dimensions.width}x${room.dimensions.length} ft)`)
        .join(', ');

    return `TASK: Convert the input 2D floor plan into a **photorealistic, top-down 3D architectural render**.

STRICT REQUIREMENTS (do not violate):
1) **REMOVE ALL TEXT**: Do not render any letters, numbers, labels, dimensions, or annotations. Floors must be continuous where text used to be.
2) **GEOMETRY MUST MATCH**: Walls, rooms, doors, and windows must follow the exact lines and positions in the plan. Do not shift or resize.
3) **TOP-DOWN ONLY**: Orthographic top-down view. No perspective tilt.
4) **CLEAN, REALISTIC OUTPUT**: Crisp edges, balanced lighting, and realistic materials. No sketch/hand-drawn look.
5) **NO EXTRA CONTENT**: Do not add rooms, furniture, or objects that are not clearly indicated by the plan.

STRUCTURE & DETAILS:
- **Walls**: Extrude precisely from the plan lines. Consistent wall height and thickness.
- **Doors**: Convert door swing arcs into open doors, aligned to the plan.
- **Windows**: Convert thin perimeter lines into realistic glass windows.

FURNITURE & ROOM MAPPING (only where icons/fixtures are clearly shown):
- Bed icon → realistic bed with duvet and pillows.
- Sofa icon → modern sectional or sofa.
- Dining table icon → table with chairs.
- Kitchen icon → counters with sink and stove.
- Bathroom icon → toilet, sink, and tub/shower.
- Office/study icon → desk, chair, and minimal shelving.
- Porch/patio/balcony icon → outdoor seating or simple furniture (keep minimal).
- Utility/laundry icon → washer/dryer and minimal cabinetry.

STYLE & LIGHTING:
- Style: ${style}
- Lighting: ${lighting === 'natural' ? 'bright, neutral daylight' : lighting}. High clarity and balanced contrast.
- Materials: realistic wood/tile floors, clean walls, subtle shadows.
- Finish: professional architectural visualization; no text, no watermarks, no logos.

FLOOR PLAN CONTEXT:
Layout: ${roomDescriptions}
Total dimensions: ${analysis.dimensions.width}x${analysis.dimensions.height} ${analysis.dimensions.unit}
Architectural style: ${analysis.style}

Generate a photorealistic top-down 3D render following all requirements above.`;
}

/**
 * Generate 3D render using Gemini
 */
export async function generateRender(
    floorPlanImage: string,
    analysis: FloorPlanAnalysis,
    settings: ProjectSettings
): Promise<RenderResult> {
    // Validate API key before making request
    if (!isValidApiKey) {
        throw new Error('Invalid or missing GOOGLE_AI_API_KEY. Please set a valid Gemini API key in your .env file.');
    }
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        const prompt = generateRenderPrompt(analysis, settings);

        // Convert base64 to proper format if needed
        const base64Data = floorPlanImage.startsWith('data:')
            ? floorPlanImage.split(',')[1]
            : floorPlanImage;

        const startTime = Date.now();

        const result = await model.generateContent([
            {
                inlineData: {
                    mimeType: 'image/png',
                    data: base64Data,
                },
            },
            { text: prompt },
        ]);

        const response = await result.response;
        const text = response.text();

        const processingTime = Date.now() - startTime;

        // Note: Gemini 1.5 Pro doesn't generate images directly
        // This is a placeholder - in production, you would:
        // 1. Use Gemini to generate detailed description
        // 2. Pass to an image generation model (Imagen, DALL-E, etc.)
        // For now, we'll return the analysis as metadata

        return {
            imageUrl: '', // Placeholder - would be actual generated image URL
            metadata: {
                model: 'gemini-1.5-pro',
                timestamp: Date.now(),
                processingTime,
            },
        };
    } catch (error) {
        console.error('Error generating render with Gemini:', error);
        throw new Error(`Render generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Generate enhanced description for 3D rendering
 * This can be used with external image generation APIs
 */
export async function generateRenderDescription(
    analysis: FloorPlanAnalysis,
    settings: ProjectSettings
): Promise<string> {
    // Validate API key before making request
    if (!isValidApiKey) {
        throw new Error('Invalid or missing GOOGLE_AI_API_KEY. Please set a valid Gemini API key in your .env file.');
    }
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        const prompt = `Based on this floor plan analysis, create a detailed description for a 3D rendering:

${JSON.stringify(analysis, null, 2)}

Style: ${settings.style}
Lighting: ${settings.lighting}

Provide a detailed, vivid description of how this interior space should look in a photorealistic 3D render. Include:
- Room layout and flow
- Furniture placement and style
- Color palette and materials
- Lighting setup and atmosphere
- Decorative elements
- Textures and finishes

Keep it concise but detailed enough for an AI image generator.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error('Error generating render description:', error);
        throw error;
    }
}

/**
 * Test Gemini API connection
 */
export async function testGeminiConnection(): Promise<boolean> {
    // Check API key validity
    if (!isValidApiKey) {
        console.error('Invalid or missing GOOGLE_AI_API_KEY');
        return false;
    }

    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        const result = await model.generateContent('Hello! Please respond with "OK" if you can read this.');
        const response = await result.response;
        return response.text().length > 0;
    } catch (error) {
        console.error('Gemini API test failed:', error);
        return false;
    }
}
