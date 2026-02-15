// Settings page for API configuration and testing

import type { Route } from "./+types/settings";
import { useState, useEffect } from "react";
import Navbar from "../../components/Navbar";
import { useAuth } from "../contexts/AuthContext";
import { testAllConnections, getStatusMessage, type APIStatus } from "../lib/apiTest";
import { Loader2, CheckCircle, XCircle, RefreshCw } from "lucide-react";

export function meta({ }: Route.MetaArgs) {
    return [
        { title: "Settings - Visify" },
        { name: "description", content: "Configure and test API connections" },
    ];
}

export default function Settings() {
    const { isAuthenticated } = useAuth();
    const [apiStatus, setApiStatus] = useState<APIStatus | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [statusMessage, setStatusMessage] = useState<string>("");

    const testConnections = async () => {
        setIsLoading(true);
        try {
            const status = await testAllConnections();
            setApiStatus(status);
            setStatusMessage(getStatusMessage(status));
        } catch (error) {
            console.error("Error testing connections:", error);
            setStatusMessage("Failed to test connections");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        testConnections();
    }, []);

    const StatusIcon = ({ connected }: { connected: boolean }) => {
        if (connected) {
            return <CheckCircle size={20} style={{ color: '#10b981' }} />;
        }
        return <XCircle size={20} style={{ color: '#ef4444' }} />;
    };

    return (
        <div className="home">
            <Navbar />

            <section className="projects" style={{ paddingTop: '6rem' }}>
                <div className="section-inner">
                    <div className="section-head">
                        <div className="copy">
                            <h2>Settings & API Status</h2>
                            <p>Configure and test your API connections</p>
                        </div>
                        <button
                            className="btn btn--primary btn--md"
                            onClick={testConnections}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="animate-spin" size={16} style={{ marginRight: '0.5rem' }} />
                                    Testing...
                                </>
                            ) : (
                                <>
                                    <RefreshCw size={16} style={{ marginRight: '0.5rem' }} />
                                    Test Connections
                                </>
                            )}
                        </button>
                    </div>

                    {!isAuthenticated && (
                        <div style={{
                            padding: '2rem',
                            background: '#fef3c7',
                            border: '1px solid #fbbf24',
                            borderRadius: '0.5rem',
                            marginBottom: '2rem'
                        }}>
                            <p style={{ color: '#92400e', fontWeight: '600' }}>
                                ⚠️ Please sign in to use the full features of Visify
                            </p>
                        </div>
                    )}

                    <div style={{
                        background: 'white',
                        borderRadius: '1rem',
                        border: '1px solid #e5e7eb',
                        padding: '2rem',
                        marginBottom: '2rem'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
                            API Connection Status
                        </h3>

                        {isLoading ? (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>
                                <Loader2 className="animate-spin" size={48} style={{ margin: '0 auto', color: '#f97316' }} />
                                <p style={{ marginTop: '1rem', color: '#71717a' }}>Testing connections...</p>
                            </div>
                        ) : apiStatus ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {/* Claude Status */}
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '1rem',
                                    background: '#f9fafb',
                                    borderRadius: '0.5rem',
                                    border: '1px solid #e5e7eb'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <StatusIcon connected={apiStatus.claude.connected} />
                                        <div>
                                            <p style={{ fontWeight: '600' }}>Claude AI (Anthropic)</p>
                                            <p style={{ fontSize: '0.875rem', color: '#71717a' }}>
                                                Floor plan analysis
                                            </p>
                                        </div>
                                    </div>
                                    {!apiStatus.claude.connected && (
                                        <p style={{ fontSize: '0.875rem', color: '#ef4444' }}>
                                            {apiStatus.claude.error}
                                        </p>
                                    )}
                                </div>

                                {/* Gemini Status */}
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '1rem',
                                    background: '#f9fafb',
                                    borderRadius: '0.5rem',
                                    border: '1px solid #e5e7eb'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <StatusIcon connected={apiStatus.gemini.connected} />
                                        <div>
                                            <p style={{ fontWeight: '600' }}>Gemini AI (Google)</p>
                                            <p style={{ fontSize: '0.875rem', color: '#71717a' }}>
                                                3D render generation
                                            </p>
                                        </div>
                                    </div>
                                    {!apiStatus.gemini.connected && (
                                        <p style={{ fontSize: '0.875rem', color: '#ef4444' }}>
                                            {apiStatus.gemini.error}
                                        </p>
                                    )}
                                </div>

                                {/* Puter Status */}
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '1rem',
                                    background: '#f9fafb',
                                    borderRadius: '0.5rem',
                                    border: '1px solid #e5e7eb'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <StatusIcon connected={apiStatus.puter.connected} />
                                        <div>
                                            <p style={{ fontWeight: '600' }}>Puter.js</p>
                                            <p style={{ fontSize: '0.875rem', color: '#71717a' }}>
                                                Authentication & storage
                                            </p>
                                        </div>
                                    </div>
                                    {!apiStatus.puter.connected && (
                                        <p style={{ fontSize: '0.875rem', color: '#ef4444' }}>
                                            {apiStatus.puter.error}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <p style={{ color: '#71717a', textAlign: 'center' }}>
                                Click "Test Connections" to check API status
                            </p>
                        )}
                    </div>

                    <div style={{
                        background: 'white',
                        borderRadius: '1rem',
                        border: '1px solid #e5e7eb',
                        padding: '2rem'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
                            Setup Instructions
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div>
                                <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                                    1. Get API Keys
                                </h4>
                                <ul style={{ listStyle: 'disc', paddingLeft: '1.5rem', color: '#71717a', fontSize: '0.875rem' }}>
                                    <li>
                                        <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer" style={{ color: '#f97316', textDecoration: 'underline' }}>
                                            Get Claude API Key
                                        </a>
                                    </li>
                                    <li>
                                        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style={{ color: '#f97316', textDecoration: 'underline' }}>
                                            Get Gemini API Key
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            <div>
                                <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                                    2. Add to .env File
                                </h4>
                                <pre style={{
                                    background: '#1f2937',
                                    color: '#f3f4f6',
                                    padding: '1rem',
                                    borderRadius: '0.5rem',
                                    fontSize: '0.875rem',
                                    overflow: 'auto'
                                }}>
                                    {`ANTHROPIC_API_KEY=your-claude-key-here
GOOGLE_AI_API_KEY=your-gemini-key-here`}
                                </pre>
                            </div>

                            <div>
                                <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                                    3. Restart Dev Server
                                </h4>
                                <p style={{ color: '#71717a', fontSize: '0.875rem' }}>
                                    After adding your API keys, restart the development server for changes to take effect.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
