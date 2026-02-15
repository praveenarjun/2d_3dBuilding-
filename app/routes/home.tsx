import type { Route } from "./+types/home";
import { useState } from "react";
import { useNavigate } from "react-router";
import Navbar from "../../components/Navbar";
import FileUpload from "../../components/FileUpload";
import { useAuth } from "../contexts/AuthContext";
import { useProjectStore } from "../store/projectStore";
import { processFloorPlan } from "../lib/ai/orchestrator";
import type { ProjectSettings } from "../types";
import { Loader2 } from "lucide-react";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "Visify - AI-Powered Floor Plan Visualizer" },
    { name: "description", content: "Transform 2D floor plans into photorealistic 3D renders with AI" },
  ];
}

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { setCurrentProject, isProcessing, setIsProcessing, setProcessingStep } = useProjectStore();
  const [processingMessage, setProcessingMessage] = useState<string>("");
  const [processingProgress, setProcessingProgress] = useState<number>(0);

  const handleUploadComplete = async (file: File, preview: string) => {
    if (!isAuthenticated || !user) {
      alert("Please sign in to upload floor plans");
      return;
    }

    try {
      setIsProcessing(true);
      setProcessingMessage("Starting processing...");
      setProcessingProgress(0);

      // Default settings - could be customizable in the future
      const settings: ProjectSettings = {
        style: 'modern',
        quality: 'high',
        lighting: 'natural',
      };

      const project = await processFloorPlan(
        user.id,
        file,
        preview,
        settings,
        (progress) => {
          setProcessingStep(progress.step);
          setProcessingMessage(progress.message);
          setProcessingProgress(progress.progress);
        }
      );

      setCurrentProject(project);
      setIsProcessing(false);

      // Navigate to visualizer
      navigate(`/visualizer/${project.id}`);
    } catch (error) {
      console.error("Processing error:", error);
      console.error("Error details:", {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });

      setIsProcessing(false);
      setProcessingMessage("");

      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`Processing failed: ${errorMessage}\n\nPlease check:\n1. Your API keys are correct in .env\n2. You're signed in with Puter.js\n3. Check browser console for details`);
    }
  };

  return (
    <div className="home">
      <Navbar />

      <section className="hero">
        <div className="announce">
          <div className="dot">
            <div className="pulse" />
          </div>
          <p>AI-Powered Visualization</p>
        </div>

        <h1>
          Transform Floor Plans
          <br />
          Into 3D Reality
        </h1>

        <p className="subtitle">
          Upload your 2D floor plan and watch AI transform it into a photorealistic 3D render in seconds
        </p>

        <div className="upload-shell" id="upload">
          <div className="grid-overlay" />
          <div className="upload-card">
            <div className="upload-head">
              <div className="upload-icon">
                <span className="icon">🏠</span>
              </div>
              <h3>Upload Your Floor Plan</h3>
              <p>Drag and drop or click to browse</p>
            </div>

            {isProcessing ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <Loader2 className="animate-spin" size={48} style={{ margin: '0 auto', color: '#f97316' }} />
                <p style={{ marginTop: '1rem', fontWeight: 'bold' }}>{processingMessage}</p>
                <div style={{
                  width: '100%',
                  height: '4px',
                  background: '#e5e7eb',
                  borderRadius: '2px',
                  marginTop: '1rem',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${processingProgress}%`,
                    height: '100%',
                    background: '#f97316',
                    transition: 'width 0.3s ease'
                  }} />
                </div>
              </div>
            ) : (
              <FileUpload onUploadComplete={handleUploadComplete} />
            )}
          </div>
        </div>
      </section>

      <section className="projects">
        <div className="section-inner">
          <div className="section-head">
            <div className="copy">
              <h2>How It Works</h2>
              <p>Three simple steps to visualize your space</p>
            </div>
          </div>

          <div className="projects-grid">
            <div className="project-card">
              <div className="preview" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '4rem' }}>📤</span>
              </div>
              <div className="card-body">
                <div>
                  <h3>1. Upload</h3>
                  <div className="meta">
                    <span>Upload your 2D floor plan</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="project-card">
              <div className="preview" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '4rem' }}>🤖</span>
              </div>
              <div className="card-body">
                <div>
                  <h3>2. AI Processing</h3>
                  <div className="meta">
                    <span>AI analyzes and generates 3D render</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="project-card">
              <div className="preview" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '4rem' }}>✨</span>
              </div>
              <div className="card-body">
                <div>
                  <h3>3. Visualize</h3>
                  <div className="meta">
                    <span>View your photorealistic 3D render</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="partners">
        <div className="section-inner">
          <p style={{ textAlign: 'center', marginBottom: '2rem', color: '#71717a', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Powered by cutting-edge AI
          </p>
          <div className="logos">
            <div className="logo-item">
              <span>Claude AI</span>
            </div>
            <div className="logo-item">
              <span>Gemini</span>
            </div>
            <div className="logo-item">
              <span>Puter.js</span>
            </div>
            <div className="logo-item">
              <span>React</span>
            </div>
            <div className="logo-item">
              <span>TypeScript</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
