// TypeScript type definitions for the application

export interface User {
    username: string;
    email: string;
    id: string;
}

export interface Project {
    id: string;
    userId: string;
    name: string;
    createdAt: number;
    updatedAt: number;
    status: 'uploading' | 'analyzing' | 'rendering' | 'completed' | 'failed';
    files: {
        original?: string;  // Puter.js file path
        render?: string;    // Puter.js file path
    };
    analysis?: FloorPlanAnalysis;
    settings: ProjectSettings;
    error?: string;
}

export interface FloorPlanAnalysis {
    rooms: Room[];
    dimensions: {
        width: number;
        height: number;
        unit: 'feet' | 'meters';
    };
    style: string;
    features: string[];
}

export interface Room {
    type: string;
    dimensions: {
        width: number;
        length: number;
    };
    position: {
        x: number;
        y: number;
    };
    features: string[];
}

export interface ProjectSettings {
    style: 'modern' | 'traditional' | 'minimalist' | 'industrial' | 'scandinavian';
    quality: 'standard' | 'high' | 'ultra';
    lighting: 'natural' | 'warm' | 'cool' | 'dramatic';
}

export interface RenderResult {
    imageUrl: string;
    metadata: {
        model: string;
        timestamp: number;
        processingTime: number;
    };
}

export interface UploadState {
    file: File | null;
    preview: string | null;
    progress: number;
    status: 'idle' | 'uploading' | 'processing' | 'completed' | 'error';
    error: string | null;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}
