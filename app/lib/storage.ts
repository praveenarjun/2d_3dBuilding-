// Storage utilities for managing projects and files

import { uploadFile, getFileUrl, kvSet, kvGet, kvList, kvDel } from './puter';
import type { Project, FloorPlanAnalysis, ProjectSettings } from '../types';

/**
 * Generate a unique project ID
 */
export function generateProjectId(): string {
    return `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get storage path for a project file
 */
export function getProjectPath(userId: string, projectId: string, filename: string): string {
    return `/projects/${userId}/${projectId}/${filename}`;
}

/**
 * Upload floor plan and create project
 */
export async function createProject(
    userId: string,
    file: File,
    settings: ProjectSettings
): Promise<Project> {
    const projectId = generateProjectId();
    const originalPath = getProjectPath(userId, projectId, 'original.png');

    try {
        // Upload original floor plan
        await uploadFile(file, originalPath);

        // Create project metadata
        const project: Project = {
            id: projectId,
            userId,
            name: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
            createdAt: Date.now(),
            updatedAt: Date.now(),
            status: 'uploading',
            files: {
                original: originalPath,
            },
            settings,
        };

        // Save to KV store
        await saveProject(project);

        return project;
    } catch (error) {
        console.error('Error creating project:', error);
        throw error;
    }
}

/**
 * Save project to KV store
 */
export async function saveProject(project: Project): Promise<void> {
    const key = `project:${project.userId}:${project.id}`;
    await kvSet(key, project);
}

/**
 * Get project by ID
 */
export async function getProject(userId: string, projectId: string): Promise<Project | null> {
    const key = `project:${userId}:${projectId}`;
    return await kvGet<Project>(key);
}

/**
 * Update project status
 */
export async function updateProjectStatus(
    userId: string,
    projectId: string,
    status: Project['status'],
    error?: string
): Promise<void> {
    const project = await getProject(userId, projectId);
    if (!project) {
        throw new Error('Project not found');
    }

    project.status = status;
    project.updatedAt = Date.now();
    if (error) {
        project.error = error;
    }

    await saveProject(project);
}

/**
 * Save floor plan analysis to project
 */
export async function saveAnalysis(
    userId: string,
    projectId: string,
    analysis: FloorPlanAnalysis
): Promise<void> {
    const project = await getProject(userId, projectId);
    if (!project) {
        throw new Error('Project not found');
    }

    project.analysis = analysis;
    project.status = 'analyzing';
    project.updatedAt = Date.now();

    await saveProject(project);
}

/**
 * Save render to project
 */
export async function saveRender(
    userId: string,
    projectId: string,
    renderBlob: Blob
): Promise<void> {
    const project = await getProject(userId, projectId);
    if (!project) {
        throw new Error('Project not found');
    }

    const renderPath = getProjectPath(userId, projectId, 'render.png');

    // Convert blob to file
    const renderFile = new File([renderBlob], 'render.png', { type: 'image/png' });
    await uploadFile(renderFile, renderPath);

    project.files.render = renderPath;
    project.status = 'completed';
    project.updatedAt = Date.now();

    await saveProject(project);
}

/**
 * Get all projects for a user
 */
export async function getUserProjects(userId: string): Promise<Project[]> {
    const prefix = `project:${userId}:`;
    const keys = await kvList(prefix);

    const projects: Project[] = [];
    for (const key of keys) {
        const project = await kvGet<Project>(key);
        if (project) {
            projects.push(project);
        }
    }

    // Sort by creation date (newest first)
    return projects.sort((a, b) => b.createdAt - a.createdAt);
}

/**
 * Delete project
 */
export async function deleteProject(userId: string, projectId: string): Promise<void> {
    const key = `project:${userId}:${projectId}`;
    await kvDel(key);

    // Note: Files in Puter.js storage are not deleted automatically
    // You may want to implement file deletion as well
}

/**
 * Get file URL for display
 */
export async function getProjectFileUrl(filePath: string): Promise<string> {
    return await getFileUrl(filePath);
}
