import { useState } from 'react';
import type { ScreenName, FormErrors } from '../types';
import { useAuth } from '../context/AuthContext';

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

export default function ProfileScreen({ onNavigate }: Props) {
    const { user, logout } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [showPasswordSection, setShowPasswordSection] = useState(false);
    const [formData, setFormData] = useState({
        fullName: user?.fullName || '',
        email: user?.email || '',
        username: user?.username || '',
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [errors, setErrors] = useState<FormErrors>({});

    const handleLogout = () => {
        if (confirm('Are you sure you want to logout?')) {
            logout();
            onNavigate('login');
        }
    };

    const handleSaveProfile = () => {
        const newErrors: FormErrors = {};
        if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        // Mock save - just close editing mode
        setIsEditing(false);
        setErrors({});
        alert('Profile updated successfully!');
    };

    const handleChangePassword = () => {
        const newErrors: FormErrors = {};
        if (!passwordData.currentPassword) newErrors.currentPassword = 'Current password is required';
        if (!passwordData.newPassword) newErrors.newPassword = 'New password is required';
        if (passwordData.newPassword.length < 8) {
            newErrors.newPassword = 'Password must be at least 8 characters';
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        // Mock password change
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setShowPasswordSection(false);
        setErrors({});
        alert('Password changed successfully!');
    };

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
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">My Profile</h1>
                </div>
            </header>

            <main className="flex-1 w-full max-w-2xl mx-auto px-4 md:px-8 py-8">
                {/* Profile Header Card */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 mb-6">
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                        <div className="relative">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center shadow-lg">
                                <span className="text-4xl font-bold text-white">
                                    {user?.fullName?.charAt(0).toUpperCase() || 'G'}
                                </span>
                            </div>
                            <button className="absolute bottom-0 right-0 w-8 h-8 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-full flex items-center justify-center shadow-sm hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors">
                                <span className="material-symbols-outlined text-[18px] text-slate-600 dark:text-slate-300">
                                    photo_camera
                                </span>
                            </button>
                        </div>
                        <div className="text-center sm:text-left flex-1">
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                                {user?.fullName || 'Guest User'}
                            </h2>
                            <p className="text-slate-500 dark:text-slate-400">@{user?.username || 'guest'}</p>
                            <span className={`inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full text-sm font-medium capitalize ${user?.role === 'admin'
                                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                                    : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                }`}>
                                <span className="material-symbols-outlined text-[16px]">
                                    {user?.role === 'admin' ? 'admin_panel_settings' : 'engineering'}
                                </span>
                                {user?.role || 'operator'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Profile Info Section */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden mb-6">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">person</span>
                            Personal Information
                        </h3>
                        {!isEditing ? (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="text-sm font-medium text-primary hover:underline flex items-center gap-1"
                            >
                                <span className="material-symbols-outlined text-[18px]">edit</span>
                                Edit
                            </button>
                        ) : (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => { setIsEditing(false); setErrors({}); }}
                                    className="text-sm font-medium text-slate-500 hover:text-slate-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveProfile}
                                    className="text-sm font-medium text-white bg-primary px-4 py-1.5 rounded-lg hover:bg-emerald-600"
                                >
                                    Save
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                                Full Name
                            </label>
                            {isEditing ? (
                                <>
                                    <input
                                        type="text"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-slate-900 dark:text-white"
                                    />
                                    {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
                                </>
                            ) : (
                                <p className="text-slate-900 dark:text-white font-medium">{user?.fullName || '-'}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                                Email Address
                            </label>
                            {isEditing ? (
                                <>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-slate-900 dark:text-white"
                                    />
                                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                                </>
                            ) : (
                                <p className="text-slate-900 dark:text-white font-medium">{user?.email || '-'}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                                Username
                            </label>
                            <p className="text-slate-900 dark:text-white font-medium">@{user?.username || 'guest'}</p>
                        </div>
                    </div>
                </div>

                {/* Password Section */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden mb-6">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">lock</span>
                            Security
                        </h3>
                    </div>
                    <div className="p-6">
                        {!showPasswordSection ? (
                            <button
                                onClick={() => setShowPasswordSection(true)}
                                className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                                        <span className="material-symbols-outlined text-slate-600 dark:text-slate-300">key</span>
                                    </div>
                                    <div className="text-left">
                                        <p className="font-medium text-slate-900 dark:text-white">Change Password</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Update your password</p>
                                    </div>
                                </div>
                                <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                            </button>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                                        Current Password
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordData.currentPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-slate-900 dark:text-white"
                                    />
                                    {errors.currentPassword && <p className="text-red-500 text-sm mt-1">{errors.currentPassword}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                                        New Password
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-slate-900 dark:text-white"
                                    />
                                    {errors.newPassword && <p className="text-red-500 text-sm mt-1">{errors.newPassword}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                                        Confirm New Password
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-slate-900 dark:text-white"
                                    />
                                    {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button
                                        onClick={() => { setShowPasswordSection(false); setErrors({}); }}
                                        className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-600 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleChangePassword}
                                        className="flex-1 py-3 rounded-xl bg-primary text-white font-medium hover:bg-emerald-600 transition-colors"
                                    >
                                        Update Password
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-400 font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                >
                    <span className="material-symbols-outlined">logout</span>
                    Log Out
                </button>
            </main>
        </div>
    );
}
