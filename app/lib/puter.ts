// Puter.js client initialization and utilities

declare global {
    interface Window {
        puter: any;
    }
}

/**
 * Initialize Puter.js SDK
 * This should be called once when the app loads
 */
export async function initializePuter(): Promise<void> {
    if (typeof window === 'undefined') {
        return; // Server-side rendering
    }

    // Wait for Puter.js to load
    let attempts = 0;
    while (!window.puter && attempts < 50) {
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
    }

    if (!window.puter) {
        throw new Error('Puter.js failed to load');
    }

    console.log('Puter.js initialized successfully');
}

/**
 * Get the Puter.js client instance
 */
export function getPuter() {
    if (typeof window === 'undefined') {
        throw new Error('Puter.js is only available in the browser');
    }

    if (!window.puter) {
        throw new Error('Puter.js not initialized. Call initializePuter() first.');
    }

    return window.puter;
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
    try {
        const puter = getPuter();
        return await puter.auth.isSignedIn();
    } catch (error) {
        console.error('Error checking authentication:', error);
        return false;
    }
}

/**
 * Get current user
 */
export async function getCurrentUser() {
    try {
        const puter = getPuter();
        const isSignedIn = await puter.auth.isSignedIn();

        if (!isSignedIn) {
            return null;
        }

        return await puter.auth.getUser();
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

/**
 * Sign in user
 */
export async function signIn() {
    const puter = getPuter();
    return await puter.auth.signIn();
}

/**
 * Sign out user
 */
export async function signOut() {
    const puter = getPuter();
    await puter.auth.signOut();

    // Clear user session from KV store
    try {
        await puter.kv.del('user_session');
    } catch (error) {
        console.error('Error clearing user session:', error);
    }
}

/**
 * Upload file to Puter.js storage
 */
export async function uploadFile(file: File, path: string): Promise<string> {
    const puter = getPuter();

    try {
        const result = await puter.fs.write(path, file, { createMissingParents: true });
        return result.path;
    } catch (error) {
        console.error('Error uploading file:', error);
        throw error;
    }
}

/**
 * Read file from Puter.js storage
 */
export async function readFile(path: string): Promise<Blob> {
    const puter = getPuter();

    try {
        return await puter.fs.read(path);
    } catch (error) {
        console.error('Error reading file:', error);
        throw error;
    }
}

/**
 * Get file URL from Puter.js storage
 */
export async function getFileUrl(path: string): Promise<string> {
    const puter = getPuter();

    try {
        const result = await puter.fs.stat(path);
        return result.url || '';
    } catch (error) {
        console.error('Error getting file URL:', error);
        throw error;
    }
}

/**
 * Store data in Puter.js KV store
 */
export async function kvSet(key: string, value: any): Promise<void> {
    const puter = getPuter();

    try {
        await puter.kv.set(key, JSON.stringify(value));
    } catch (error) {
        console.error('Error setting KV value:', error);
        throw error;
    }
}

/**
 * Get data from Puter.js KV store
 */
export async function kvGet<T = any>(key: string): Promise<T | null> {
    const puter = getPuter();

    try {
        const value = await puter.kv.get(key);
        return value ? JSON.parse(value) : null;
    } catch (error) {
        console.error('Error getting KV value:', error);
        return null;
    }
}

/**
 * Delete data from Puter.js KV store
 */
export async function kvDel(key: string): Promise<void> {
    const puter = getPuter();

    try {
        await puter.kv.del(key);
    } catch (error) {
        console.error('Error deleting KV value:', error);
        throw error;
    }
}

/**
 * List all keys with a prefix from Puter.js KV store
 */
export async function kvList(prefix: string): Promise<string[]> {
    const puter = getPuter();

    try {
        return await puter.kv.list(prefix);
    } catch (error) {
        console.error('Error listing KV keys:', error);
        return [];
    }
}
