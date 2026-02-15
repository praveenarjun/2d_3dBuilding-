// API Connection Testing Utility

import { testClaudeConnection } from './ai/claude';
import { testGeminiConnection } from './ai/gemini';

export interface APIStatus {
    claude: {
        connected: boolean;
        error?: string;
    };
    gemini: {
        connected: boolean;
        error?: string;
    };
    puter: {
        connected: boolean;
        error?: string;
    };
}

/**
 * Test all API connections
 */
export async function testAllConnections(): Promise<APIStatus> {
    const status: APIStatus = {
        claude: { connected: false },
        gemini: { connected: false },
        puter: { connected: false },
    };

    // Test Claude
    try {
        const claudeOk = await testClaudeConnection();
        status.claude.connected = claudeOk;
        if (!claudeOk) {
            status.claude.error = 'Connection failed';
        }
    } catch (error) {
        status.claude.connected = false;
        status.claude.error = error instanceof Error ? error.message : 'Unknown error';
    }

    // Test Gemini
    try {
        const geminiOk = await testGeminiConnection();
        status.gemini.connected = geminiOk;
        if (!geminiOk) {
            status.gemini.error = 'Connection failed';
        }
    } catch (error) {
        status.gemini.connected = false;
        status.gemini.error = error instanceof Error ? error.message : 'Unknown error';
    }

    // Test Puter
    try {
        if (typeof window !== 'undefined' && window.puter) {
            status.puter.connected = true;
        } else {
            status.puter.connected = false;
            status.puter.error = 'Puter.js not loaded';
        }
    } catch (error) {
        status.puter.connected = false;
        status.puter.error = error instanceof Error ? error.message : 'Unknown error';
    }

    return status;
}

/**
 * Get a user-friendly status message
 */
export function getStatusMessage(status: APIStatus): string {
    const messages: string[] = [];

    if (!status.claude.connected) {
        messages.push(`❌ Claude: ${status.claude.error || 'Not connected'}`);
    } else {
        messages.push('✅ Claude: Connected');
    }

    if (!status.gemini.connected) {
        messages.push(`❌ Gemini: ${status.gemini.error || 'Not connected'}`);
    } else {
        messages.push('✅ Gemini: Connected');
    }

    if (!status.puter.connected) {
        messages.push(`❌ Puter.js: ${status.puter.error || 'Not connected'}`);
    } else {
        messages.push('✅ Puter.js: Connected');
    }

    return messages.join('\n');
}
