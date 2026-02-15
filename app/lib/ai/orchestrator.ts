// AI Orchestrator - Coordinates the complete floor plan to 3D render pipeline

import { analyzeFloorPlan } from './claude';
import { generateRenderDescription } from './gemini';
import { createProject, saveAnalysis, updateProjectStatus } from '../storage';
import type { Project, ProjectSettings, FloorPlanAnalysis } from '../../types';


export interface ProcessingProgress {
    step: 'uploading' | 'analyzing' | 'rendering' | 'saving' | 'completed';
    progress: number; // 0-100
    message: string;
}

export type ProgressCallback = (progress: ProcessingProgress) => void;

/**
 * Process a floor plan through the complete AI pipeline
 */
export async function processFloorPlan(
    userId: string,
    file: File,
    filePreview: string,
    settings: ProjectSettings,
    onProgress?: ProgressCallback
): Promise<Project> {
    let project: Project | null = null;

    try {
        // Step 1: Create project and upload file
        onProgress?.({
            step: 'uploading',
            progress: 10,
            message: 'Creating project...',
        });

        project = await createProject(userId, file, settings);

        onProgress?.({
            step: 'uploading',
            progress: 20,
            message: 'Floor plan uploaded successfully',
        });

        // Step 2: Analyze floor plan with Claude
        onProgress?.({
            step: 'analyzing',
            progress: 30,
            message: 'Analyzing floor plan with AI...',
        });

        const analysis: FloorPlanAnalysis = await analyzeFloorPlan(filePreview);

        await saveAnalysis(userId, project.id, analysis);

        onProgress?.({
            step: 'analyzing',
            progress: 50,
            message: 'Floor plan analysis complete',
        });

        // Step 3: Generate 3D render description with Gemini
        onProgress?.({
            step: 'rendering',
            progress: 60,
            message: 'Generating 3D render description...',
        });

        const renderDescription = await generateRenderDescription(analysis, settings);

        onProgress?.({
            step: 'rendering',
            progress: 80,
            message: 'Render description generated',
        });

        // Step 4: Mark as completed
        // Note: In production, you would generate actual 3D render image here
        // For now, we'll just save the description and mark as completed
        onProgress?.({
            step: 'saving',
            progress: 90,
            message: 'Saving results...',
        });

        await updateProjectStatus(userId, project.id, 'completed');

        onProgress?.({
            step: 'completed',
            progress: 100,
            message: 'Processing complete!',
        });

        // Return updated project
        const { getProject } = await import('../storage');
        const updatedProject = await getProject(userId, project!.id);
        return updatedProject!;

    } catch (error) {
        console.error('Error processing floor plan:', error);
        console.error('Error details:', {
            name: error instanceof Error ? error.name : 'Unknown',
            message: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
        });

        // Update project status to failed
        if (project) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            console.log('Updating project status to failed:', errorMessage);

            try {
                await updateProjectStatus(
                    userId,
                    project.id,
                    'failed',
                    errorMessage
                );
            } catch (updateError) {
                console.error('Failed to update project status:', updateError);
            }
        }

        onProgress?.({
            step: 'rendering',
            progress: 0,
            message: `Processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        });

        throw error;
    }
}

/**
 * Retry processing a failed project
 */
export async function retryProcessing(
    userId: string,
    projectId: string,
    onProgress?: ProgressCallback
): Promise<Project> {
    const { getProject } = await import('../storage');
    const project = await getProject(userId, projectId);

    if (!project) {
        throw new Error('Project not found');
    }

    if (!project.files.original) {
        throw new Error('Original floor plan not found');
    }

    // Get the original file (this is a simplified version)
    // In production, you'd fetch the file from Puter.js storage
    throw new Error('Retry not yet implemented - please upload a new floor plan');
}
