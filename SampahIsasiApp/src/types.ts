// Type definitions for SampahIsasi App

export type ScreenName = 'login' | 'register' | 'dashboard' | 'live-detection' | 'settings' | 'history' | 'profile';

export interface User {
    id: string;
    fullName: string;
    email: string;
    username: string;
    role: 'admin' | 'operator';
    avatar?: string;
    createdAt: Date;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export interface LoginFormData {
    username: string;
    password: string;
    role: 'admin' | 'operator';
    rememberMe: boolean;
}

export interface RegisterFormData {
    fullName: string;
    email: string;
    username: string;
    password: string;
    confirmPassword: string;
    role: 'admin' | 'operator';
}

export interface FormErrors {
    [key: string]: string;
}

export interface ClassificationResult {
    id: string;
    category: 'organic' | 'inorganic';
    subClass: string;
    confidence: number;
    timestamp: Date;
    imageUrl?: string;
}

export interface DailyStats {
    organic: number;
    inorganic: number;
    total: number;
    date: Date;
}

export interface NavigationProps {
    onNavigate: (screen: ScreenName) => void;
}
