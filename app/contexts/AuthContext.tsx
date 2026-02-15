// Authentication context for managing user state

import React, { createContext, useContext, useState, useEffect } from 'react';
import { initializePuter, getCurrentUser, signIn as puterSignIn, signOut as puterSignOut } from '../lib/puter';
import type { AuthState, User } from '../types';

interface AuthContextType extends AuthState {
    signIn: () => Promise<void>;
    signOut: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true,
    });

    // Initialize Puter and check auth status on mount
    useEffect(() => {
        async function initialize() {
            try {
                await initializePuter();
                await refreshUser();
            } catch (error) {
                console.error('Failed to initialize auth:', error);
                setAuthState({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
            }
        }

        initialize();
    }, []);

    const refreshUser = async () => {
        try {
            const user = await getCurrentUser();
            setAuthState({
                user: user ? {
                    username: user.username,
                    email: user.email,
                    id: user.id || user.username,
                } : null,
                isAuthenticated: !!user,
                isLoading: false,
            });
        } catch (error) {
            console.error('Error refreshing user:', error);
            setAuthState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });
        }
    };

    const signIn = async () => {
        try {
            await puterSignIn();
            await refreshUser();
        } catch (error) {
            console.error('Sign in error:', error);
            throw error;
        }
    };

    const signOut = async () => {
        try {
            await puterSignOut();
            setAuthState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });
        } catch (error) {
            console.error('Sign out error:', error);
            throw error;
        }
    };

    const value: AuthContextType = {
        ...authState,
        signIn,
        signOut,
        refreshUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
