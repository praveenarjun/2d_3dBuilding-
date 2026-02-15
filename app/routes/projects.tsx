// Projects gallery page - displays user's past renders

import type { Route } from "./+types/projects";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import Navbar from "../../components/Navbar";
import { useAuth } from "../contexts/AuthContext";
import { getUserProjects } from "../lib/storage";
import type { Project } from "../types";
import { Loader2 } from "lucide-react";

export function meta({ }: Route.MetaArgs) {
    return [
        { title: "My Projects - Visify" },
        { name: "description", content: "View all your AI-generated 3D renders" },
    ];
}

export default function Projects() {
    const { user, isAuthenticated, isLoading: authLoading } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadProjects() {
            if (!isAuthenticated || !user) {
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                const userProjects = await getUserProjects(user.id);
                setProjects(userProjects);
            } catch (err) {
                console.error("Error loading projects:", err);
                setError("Failed to load projects");
            } finally {
                setIsLoading(false);
            }
        }

        if (!authLoading) {
            loadProjects();
        }
    }, [isAuthenticated, user, authLoading]);

    const getStatusBadge = (status: Project['status']) => {
        const badges = {
            uploading: { text: 'Uploading', color: '#3b82f6' },
            analyzing: { text: 'Analyzing', color: '#8b5cf6' },
            rendering: { text: 'Rendering', color: '#f97316' },
            completed: { text: 'Completed', color: '#10b981' },
            failed: { text: 'Failed', color: '#ef4444' },
        };

        const badge = badges[status];
        return (
            <div className="badge">
                <span style={{ color: badge.color }}>{badge.text}</span>
            </div>
        );
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <div className="home">
            <Navbar />

            <section className="projects" style={{ paddingTop: '6rem' }}>
                <div className="section-inner">
                    <div className="section-head">
                        <div className="copy">
                            <h2>My Projects</h2>
                            <p>All your AI-generated 3D renders in one place</p>
                        </div>
                        <Link to="/" className="btn btn--primary btn--md">
                            + New Project
                        </Link>
                    </div>

                    {authLoading || isLoading ? (
                        <div className="loading">
                            <Loader2 className="animate-spin" size={32} style={{ color: '#f97316' }} />
                            <span style={{ marginLeft: '1rem' }}>Loading projects...</span>
                        </div>
                    ) : !isAuthenticated ? (
                        <div className="empty">
                            <p>Please sign in to view your projects</p>
                        </div>
                    ) : error ? (
                        <div className="empty">
                            <p style={{ color: '#ef4444' }}>{error}</p>
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="empty">
                            <p>No projects yet. Upload your first floor plan to get started!</p>
                        </div>
                    ) : (
                        <div className="projects-grid">
                            {projects.map((project) => (
                                <Link
                                    key={project.id}
                                    to={project.status === 'completed' ? `/visualizer/${project.id}` : '#'}
                                    className="project-card group"
                                    style={{ cursor: project.status === 'completed' ? 'pointer' : 'default' }}
                                >
                                    <div className="preview">
                                        {project.files.render ? (
                                            <img src={project.files.render} alt={project.name} />
                                        ) : (
                                            <div style={{
                                                width: '100%',
                                                height: '100%',
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}>
                                                <span style={{ fontSize: '3rem' }}>🏠</span>
                                            </div>
                                        )}
                                        {getStatusBadge(project.status)}
                                    </div>
                                    <div className="card-body">
                                        <div>
                                            <h3>{project.name}</h3>
                                            <div className="meta">
                                                <span>{formatDate(project.createdAt)}</span>
                                                <span>{project.settings.style}</span>
                                            </div>
                                        </div>
                                        {project.status === 'completed' && (
                                            <div className="arrow">→</div>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
