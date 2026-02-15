// Zustand store for project state management

import { create } from 'zustand';
import type { Project, UploadState } from '../types';

interface ProjectStore {
    // Upload state
    uploadState: UploadState;
    setUploadState: (state: Partial<UploadState>) => void;
    resetUploadState: () => void;

    // Current project being processed
    currentProject: Project | null;
    setCurrentProject: (project: Project | null) => void;

    // Projects list
    projects: Project[];
    setProjects: (projects: Project[]) => void;
    addProject: (project: Project) => void;
    updateProject: (projectId: string, updates: Partial<Project>) => void;

    // UI state
    isProcessing: boolean;
    setIsProcessing: (isProcessing: boolean) => void;
    processingStep: 'uploading' | 'analyzing' | 'rendering' | 'saving' | 'completed' | null;
    setProcessingStep: (step: 'uploading' | 'analyzing' | 'rendering' | 'saving' | 'completed' | null) => void;
}

const initialUploadState: UploadState = {
    file: null,
    preview: null,
    progress: 0,
    status: 'idle',
    error: null,
};

export const useProjectStore = create<ProjectStore>((set) => ({
    // Upload state
    uploadState: initialUploadState,
    setUploadState: (state) =>
        set((prev) => ({
            uploadState: { ...prev.uploadState, ...state },
        })),
    resetUploadState: () => set({ uploadState: initialUploadState }),

    // Current project
    currentProject: null,
    setCurrentProject: (project) => set({ currentProject: project }),

    // Projects list
    projects: [],
    setProjects: (projects) => set({ projects }),
    addProject: (project) =>
        set((state) => ({
            projects: [project, ...state.projects],
        })),
    updateProject: (projectId, updates) =>
        set((state) => ({
            projects: state.projects.map((p) =>
                p.id === projectId ? { ...p, ...updates } : p
            ),
            currentProject:
                state.currentProject?.id === projectId
                    ? { ...state.currentProject, ...updates }
                    : state.currentProject,
        })),

    // UI state
    isProcessing: false,
    setIsProcessing: (isProcessing) => set({ isProcessing }),
    processingStep: null,
    setProcessingStep: (step) => set({ processingStep: step }),
}));
