/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { User, AuthState, LoginFormData, RegisterFormData } from '../types';

interface AuthContextType extends AuthState {
    login: (data: LoginFormData) => Promise<boolean>;
    register: (data: RegisterFormData) => Promise<boolean>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user for demo purposes (no backend)
const createMockUser = (data: LoginFormData | RegisterFormData): User => ({
    id: crypto.randomUUID(),
    fullName: 'fullName' in data ? data.fullName : data.username,
    email: 'email' in data ? data.email : `${data.username}@demo.com`,
    username: data.username,
    role: data.role,
    createdAt: new Date(),
});

export function AuthProvider({ children }: { children: ReactNode }) {
    const [authState, setAuthState] = useState<AuthState>(() => {
        const savedUser = localStorage.getItem('sampahisasi_user');
        if (savedUser) {
            try {
                const user = JSON.parse(savedUser);
                return { user, isAuthenticated: true, isLoading: false };
            } catch {
                localStorage.removeItem('sampahisasi_user');
            }
        }
        return { user: null, isAuthenticated: false, isLoading: false };
    });

    const login = async (data: LoginFormData): Promise<boolean> => {
        // Simulate API delay
        setAuthState(prev => ({ ...prev, isLoading: true }));
        await new Promise(resolve => setTimeout(resolve, 800));

        // Mock login - any credentials work for demo
        const user = createMockUser(data);

        if (data.rememberMe) {
            localStorage.setItem('sampahisasi_user', JSON.stringify(user));
        } else {
            sessionStorage.setItem('sampahisasi_user', JSON.stringify(user));
        }

        setAuthState({
            user,
            isAuthenticated: true,
            isLoading: false,
        });

        return true;
    };

    const register = async (data: RegisterFormData): Promise<boolean> => {
        // Simulate API delay
        setAuthState(prev => ({ ...prev, isLoading: true }));
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock registration
        const user = createMockUser(data);
        localStorage.setItem('sampahisasi_user', JSON.stringify(user));

        setAuthState({
            user,
            isAuthenticated: true,
            isLoading: false,
        });

        return true;
    };

    const logout = () => {
        localStorage.removeItem('sampahisasi_user');
        sessionStorage.removeItem('sampahisasi_user');
        setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
        });
    };

    return (
        <AuthContext.Provider value={{ ...authState, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
