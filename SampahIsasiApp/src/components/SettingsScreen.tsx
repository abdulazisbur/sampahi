import type { ScreenName } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

export default function SettingsScreen({ onNavigate }: Props) {
    const { isDarkMode, toggleDarkMode } = useTheme();
    const { user } = useAuth();

    return (
        <div className="bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-display min-h-screen flex flex-col">
            {/* Header */}
            <header className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 px-4 md:px-10 py-4 bg-white dark:bg-slate-800 sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => onNavigate('dashboard')}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                        <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">Settings</h1>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                        {user?.fullName || 'Guest'}
                    </span>
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary">person</span>
                    </div>
                </div>
            </header>

            <main className="flex-1 w-full max-w-3xl mx-auto px-4 md:px-8 py-8">
                {/* Appearance Section */}
                <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden mb-6">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">palette</span>
                            Appearance
                        </h2>
                    </div>
                    <div className="p-6 space-y-4">
                        {/* Dark Mode Toggle */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-slate-600 dark:text-slate-300">
                                        {isDarkMode ? 'dark_mode' : 'light_mode'}
                                    </span>
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900 dark:text-white">Dark Mode</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        {isDarkMode ? 'Currently using dark theme' : 'Currently using light theme'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={toggleDarkMode}
                                className={`relative w-14 h-8 rounded-full transition-colors ${isDarkMode ? 'bg-primary' : 'bg-slate-300'
                                    }`}
                            >
                                <span
                                    className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${isDarkMode ? 'translate-x-7' : 'translate-x-1'
                                        }`}
                                />
                            </button>
                        </div>
                    </div>
                </section>

                {/* Notifications Section */}
                <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden mb-6">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">notifications</span>
                            Notifications
                        </h2>
                    </div>
                    <div className="p-6 space-y-4">
                        <ToggleSetting
                            icon="campaign"
                            title="Alert Notifications"
                            description="Get notified when plastic usage exceeds threshold"
                            defaultChecked={true}
                        />
                        <ToggleSetting
                            icon="mail"
                            title="Email Reports"
                            description="Receive weekly summary reports via email"
                            defaultChecked={false}
                        />
                        <ToggleSetting
                            icon="smartphone"
                            title="Push Notifications"
                            description="Enable browser push notifications"
                            defaultChecked={true}
                        />
                    </div>
                </section>

                {/* Data & Privacy Section */}
                <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden mb-6">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">security</span>
                            Data & Privacy
                        </h2>
                    </div>
                    <div className="p-6 space-y-3">
                        <ActionItem
                            icon="download"
                            title="Export Data"
                            description="Download all your classification history"
                            onClick={() => alert('Export feature coming soon!')}
                        />
                        <ActionItem
                            icon="delete_forever"
                            title="Clear History"
                            description="Delete all classification records"
                            onClick={() => confirm('Are you sure you want to clear all history?')}
                            danger
                        />
                    </div>
                </section>

                {/* About Section */}
                <section className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">info</span>
                            About
                        </h2>
                    </div>
                    <div className="p-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                                <span className="material-symbols-outlined text-3xl text-primary">eco</span>
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 dark:text-white">SampahIsasi</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Version 1.2.0-beta</p>
                            </div>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            Smart Waste Classification System powered by AI. Helping communities classify and manage waste more efficiently.
                        </p>
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex gap-4">
                            <a href="#" className="text-sm text-primary hover:underline">Privacy Policy</a>
                            <a href="#" className="text-sm text-primary hover:underline">Terms of Service</a>
                            <a href="#" className="text-sm text-primary hover:underline">Contact Support</a>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

function ToggleSetting({ icon, title, description, defaultChecked }: {
    icon: string;
    title: string;
    description: string;
    defaultChecked: boolean;
}) {
    const [enabled, setEnabled] = useState(defaultChecked);

    return (
        <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                    <span className="material-symbols-outlined text-slate-600 dark:text-slate-300">{icon}</span>
                </div>
                <div>
                    <p className="font-medium text-slate-900 dark:text-white">{title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
                </div>
            </div>
            <button
                onClick={() => setEnabled(!enabled)}
                className={`relative w-12 h-7 rounded-full transition-colors ${enabled ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
            >
                <span
                    className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${enabled ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                />
            </button>
        </div>
    );
}

function ActionItem({ icon, title, description, onClick, danger }: {
    icon: string;
    title: string;
    description: string;
    onClick: () => void;
    danger?: boolean;
}) {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center justify-between p-4 rounded-xl border transition-colors ${danger
                    ? 'border-red-100 dark:border-red-900/30 hover:bg-red-50 dark:hover:bg-red-900/20'
                    : 'border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
        >
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${danger ? 'bg-red-100 dark:bg-red-900/30' : 'bg-slate-100 dark:bg-slate-700'
                    }`}>
                    <span className={`material-symbols-outlined ${danger ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-300'
                        }`}>{icon}</span>
                </div>
                <div className="text-left">
                    <p className={`font-medium ${danger ? 'text-red-700 dark:text-red-400' : 'text-slate-900 dark:text-white'
                        }`}>{title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
                </div>
            </div>
            <span className="material-symbols-outlined text-slate-400">chevron_right</span>
        </button>
    );
}

import { useState } from 'react';
