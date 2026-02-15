// Visualizer page - displays original floor plan vs 3D render

import type { Route } from "./+types/visualizer.$projectId";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import { getProject } from "../lib/storage";
import type { Project } from "../types";
import { Loader2, Download, Share2, ArrowLeft } from "lucide-react";

export function meta({ }: Route.MetaArgs) {
    return [
        { title: "Visualizer - Visify" },
        { name: "description", content: "View your AI-generated 3D render" },
    ];
}

export default function Visualizer() {
    const { projectId } = useParams();
    const { user, isAuthenticated } = useAuth();
    const [project, setProject] = useState<Project | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadProject() {
            if (!isAuthenticated || !user || !projectId) {
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                const loadedProject = await getProject(user.id, projectId);

                if (!loadedProject) {
                    setError("Project not found");
                } else {
                    setProject(loadedProject);
                }
            } catch (err) {
                console.error("Error loading project:", err);
                setError("Failed to load project");
            } finally {
                setIsLoading(false);
            }
        }

        loadProject();
    }, [projectId, isAuthenticated, user]);

    const handleExport = () => {
        if (project?.files.render) {
            // In a real implementation, this would download the file
            window.open(project.files.render, '_blank');
        }
    };

    const handleShare = async () => {
        if (project) {
            try {
                await navigator.clipboard.writeText(window.location.href);
                alert("Link copied to clipboard!");
            } catch (err) {
                console.error("Failed to copy link:", err);
            }
        }
    };

    if (isLoading) {
        return (
            <div className="visualizer-route loading">
                <Loader2 className="animate-spin" size={48} style={{ color: '#f97316' }} />
                <p style={{ marginTop: '1rem' }}>Loading project...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="visualizer-route">
                <p>Please sign in to view this project</p>
            </div>
        );
    }

    if (error || !project) {
        return (
            <div className="visualizer-route">
                <p style={{ color: '#ef4444' }}>{error || "Project not found"}</p>
                <Link to="/projects" style={{ marginTop: '1rem', color: '#f97316' }}>
                    ← Back to Projects
                </Link>
            </div>
        );
    }

    return (
        <div className="visualizer">
            {/* Top Bar */}
            <div className="topbar">
                <div className="brand">
                    <div className="logo">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                        </svg>
                    </div>
                    <span className="name">Visify</span>
                </div>
                <Link to="/projects" className="btn btn--ghost btn--sm exit">
                    <ArrowLeft className="icon" />
                    Back to Projects
                </Link>
            </div>

            {/* Main Content */}
            <div className="content">
                {/* Render Display */}
                <div className="panel">
                    <div className="panel-header">
                        <div className="panel-meta">
                            <p>AI-Generated Render</p>
                            <h2>{project.name}</h2>
                            <p className="note">
                                Style: {project.settings.style} • Lighting: {project.settings.lighting}
                            </p>
                        </div>
                        <div className="panel-actions">
                            <button className="btn btn--md export" onClick={handleExport}>
                                <Download size={16} style={{ marginRight: '0.5rem' }} />
                                Export
                            </button>
                            <button className="btn btn--md share" onClick={handleShare}>
                                <Share2 size={16} style={{ marginRight: '0.5rem' }} />
                                Share
                            </button>
                        </div>
                    </div>

                    <div className={`render-area ${project.status === 'rendering' ? 'is-processing' : ''}`}>
                        {project.status === 'completed' && project.files.render ? (
                            <img
                                src={project.files.render}
                                alt={project.name}
                                className="render-img"
                            />
                        ) : project.status === 'failed' ? (
                            <div className="render-placeholder">
                                <p style={{ color: '#ef4444' }}>Rendering failed: {project.error}</p>
                            </div>
                        ) : (
                            <div className="render-placeholder">
                                <Loader2 className="animate-spin" size={48} style={{ color: '#f97316' }} />
                                <p style={{ marginTop: '1rem' }}>Processing...</p>
                            </div>
                        )}

                        {project.status !== 'completed' && project.status !== 'failed' && (
                            <div className="render-overlay">
                                <div className="rendering-card">
                                    <Loader2 className="spinner" />
                                    <p className="title">Generating Your 3D Render</p>
                                    <p className="subtitle">This may take a few moments...</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Original Floor Plan Comparison */}
                {project.files.original && (
                    <div className="panel compare">
                        <div className="panel-header">
                            <div className="panel-meta">
                                <h3>Original Floor Plan</h3>
                            </div>
                            <p className="hint">Compare with the AI-generated render above</p>
                        </div>
                        <div className="compare-stage">
                            <img
                                src={project.files.original}
                                alt="Original floor plan"
                                className="compare-img"
                            />
                        </div>
                    </div>
                )}

                {/* Analysis Results */}
                {project.analysis && (
                    <div className="panel">
                        <div className="panel-header">
                            <div className="panel-meta">
                                <h3>Floor Plan Analysis</h3>
                                <p className="note">AI-extracted information from your floor plan</p>
                            </div>
                        </div>
                        <div style={{ padding: '1.5rem' }}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <h4 style={{ fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                                    Dimensions
                                </h4>
                                <p style={{ color: '#71717a', fontSize: '0.875rem' }}>
                                    {project.analysis.dimensions.width} × {project.analysis.dimensions.height} {project.analysis.dimensions.unit}
                                </p>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <h4 style={{ fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                                    Rooms ({project.analysis.rooms.length})
                                </h4>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
                                    {project.analysis.rooms.map((room, idx) => (
                                        <div key={idx} style={{
                                            padding: '0.75rem',
                                            background: '#f9fafb',
                                            borderRadius: '0.5rem',
                                            border: '1px solid #e5e7eb'
                                        }}>
                                            <p style={{ fontWeight: '600', fontSize: '0.875rem', textTransform: 'capitalize' }}>
                                                {room.type}
                                            </p>
                                            <p style={{ color: '#71717a', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                                {room.dimensions.width} × {room.dimensions.length} ft
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h4 style={{ fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                                    Style
                                </h4>
                                <p style={{ color: '#71717a', fontSize: '0.875rem', textTransform: 'capitalize' }}>
                                    {project.analysis.style}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
