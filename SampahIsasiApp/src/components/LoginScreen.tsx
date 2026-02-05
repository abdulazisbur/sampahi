import { useState } from 'react';
import type { ScreenName, LoginFormData, FormErrors } from '../types';
import { useAuth } from '../context/AuthContext';

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

export default function LoginScreen({ onNavigate }: Props) {
    const { login, isLoading } = useAuth();
    const [formData, setFormData] = useState<LoginFormData>({
        username: '',
        password: '',
        role: 'admin',
        rememberMe: false,
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showForgotModal, setShowForgotModal] = useState(false);

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        if (!formData.username.trim()) {
            newErrors.username = 'Username is required';
        }
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 4) {
            newErrors.password = 'Password must be at least 4 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        const success = await login(formData);
        if (success) {
            onNavigate('dashboard');
        }
    };

    return (
        <div className="relative flex flex-col min-h-screen font-display bg-background-light text-text-dark overflow-hidden selection:bg-primary selection:text-white">
            {/* Background Elements */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-white">
                <div className="absolute inset-0 bg-eco-gradient"></div>
                <div className="absolute top-[-5%] left-[5%] w-[400px] h-[400px] bg-emerald-100/40 rounded-full blur-[80px] floating-blob-1"></div>
                <div className="absolute bottom-[-5%] right-[5%] w-[500px] h-[500px] bg-green-50/60 rounded-full blur-[80px] floating-blob-2"></div>
            </div>

            <div className="relative z-10 flex flex-col min-h-screen">
                {/* Header */}
                <div className="w-full px-8 py-6 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary">
                            <span className="material-symbols-outlined text-xl">eco</span>
                        </div>
                        <span className="font-bold text-lg tracking-tight text-slate-800">SampahIsasi</span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono tracking-wider">v1.2.0-beta</div>
                </div>

                {/* Content */}
                <div className="flex-1 flex items-center justify-center p-4">
                    <div className="w-full max-w-[440px] bg-white shadow-soft border border-slate-100 rounded-3xl p-8 sm:p-10 transition-all duration-300">
                        <div className="flex flex-col items-center text-center mb-8 gap-3">
                            <div className="relative group">
                                <div className="absolute -inset-2 bg-gradient-to-tr from-primary/20 to-emerald-200/20 rounded-full blur opacity-50 group-hover:opacity-100 transition duration-500"></div>
                                <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 text-primary border border-emerald-100 shadow-sm">
                                    <span className="material-symbols-outlined text-4xl">potted_plant</span>
                                </div>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-1">Welcome Back</h1>
                                <p className="text-sm text-slate-500">Sign in to the smart waste management portal</p>
                            </div>
                        </div>

                        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                            {/* Role Selector */}
                            <div className="p-1 bg-slate-50 rounded-xl border border-slate-200 flex relative">
                                <div className="relative flex-1">
                                    <input
                                        checked={formData.role === 'admin'}
                                        onChange={() => setFormData({ ...formData, role: 'admin' })}
                                        className="peer sr-only"
                                        id="role-admin"
                                        name="role"
                                        type="radio"
                                        value="admin"
                                    />
                                    <label
                                        className="flex items-center justify-center w-full py-2 px-4 text-sm font-medium text-slate-500 rounded-lg cursor-pointer transition-all duration-200 hover:text-slate-700 peer-checked:bg-white peer-checked:text-primary peer-checked:shadow-sm peer-checked:font-semibold"
                                        htmlFor="role-admin"
                                    >
                                        <span className="material-symbols-outlined text-[18px] mr-2">admin_panel_settings</span>
                                        Admin
                                    </label>
                                </div>
                                <div className="relative flex-1">
                                    <input
                                        checked={formData.role === 'operator'}
                                        onChange={() => setFormData({ ...formData, role: 'operator' })}
                                        className="peer sr-only"
                                        id="role-operator"
                                        name="role"
                                        type="radio"
                                        value="operator"
                                    />
                                    <label
                                        className="flex items-center justify-center w-full py-2 px-4 text-sm font-medium text-slate-500 rounded-lg cursor-pointer transition-all duration-200 hover:text-slate-700 peer-checked:bg-white peer-checked:text-primary peer-checked:shadow-sm peer-checked:font-semibold"
                                        htmlFor="role-operator"
                                    >
                                        <span className="material-symbols-outlined text-[18px] mr-2">engineering</span>
                                        Operator
                                    </label>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {/* Username Field */}
                                <div>
                                    <div className={`group input-focus-ring rounded-xl bg-white border transition-all hover:border-slate-300 ${errors.username ? 'border-red-300' : 'border-slate-200'}`}>
                                        <label className="flex items-center px-4 h-14 cursor-text">
                                            <span className="material-symbols-outlined text-slate-400 mr-3 group-focus-within:text-primary transition-colors">person</span>
                                            <div className="flex-1 flex flex-col justify-center h-full relative">
                                                <input
                                                    className="w-full bg-transparent border-none p-0 text-slate-900 placeholder-transparent focus:ring-0 sm:text-sm peer pt-4 pb-1 h-full outline-none"
                                                    id="username-field"
                                                    placeholder="Username"
                                                    type="text"
                                                    value={formData.username}
                                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                                />
                                                <span className="absolute text-xs text-slate-400 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-[16px] peer-focus:top-[8px] peer-focus:text-xs peer-focus:text-primary pointer-events-none top-[8px]">
                                                    Username
                                                </span>
                                            </div>
                                        </label>
                                    </div>
                                    {errors.username && <p className="text-red-500 text-xs mt-1 ml-1">{errors.username}</p>}
                                </div>

                                {/* Password Field */}
                                <div>
                                    <div className={`group input-focus-ring rounded-xl bg-white border transition-all hover:border-slate-300 relative ${errors.password ? 'border-red-300' : 'border-slate-200'}`}>
                                        <label className="flex items-center px-4 h-14 cursor-text">
                                            <span className="material-symbols-outlined text-slate-400 mr-3 group-focus-within:text-primary transition-colors">lock</span>
                                            <div className="flex-1 flex flex-col justify-center h-full relative">
                                                <input
                                                    className="w-full bg-transparent border-none p-0 text-slate-900 placeholder-transparent focus:ring-0 sm:text-sm peer pt-4 pb-1 h-full pr-10 outline-none"
                                                    id="password-field"
                                                    placeholder="Password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    value={formData.password}
                                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                />
                                                <span className="absolute text-xs text-slate-400 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-[16px] peer-focus:top-[8px] peer-focus:text-xs peer-focus:text-primary pointer-events-none top-[8px]">
                                                    Password
                                                </span>
                                            </div>
                                        </label>
                                        <button
                                            className="absolute right-3 top-4 text-slate-400 hover:text-slate-600 transition-colors"
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            <span className="material-symbols-outlined text-[20px]">
                                                {showPassword ? 'visibility_off' : 'visibility'}
                                            </span>
                                        </button>
                                    </div>
                                    {errors.password && <p className="text-red-500 text-xs mt-1 ml-1">{errors.password}</p>}
                                </div>
                            </div>

                            <div className="flex justify-between items-center text-sm px-1">
                                <label className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        className="rounded border-slate-300 text-primary focus:ring-primary/20 group-hover:border-primary transition-colors"
                                        type="checkbox"
                                        checked={formData.rememberMe}
                                        onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                                    />
                                    <span className="text-slate-500 group-hover:text-slate-700 transition-colors">Remember me</span>
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowForgotModal(true)}
                                    className="text-primary hover:text-primary-dark transition-colors font-medium"
                                >
                                    Forgot Password?
                                </button>
                            </div>

                            <button
                                disabled={isLoading}
                                className="relative overflow-hidden group w-full h-12 rounded-xl bg-primary hover:bg-emerald-600 text-white font-semibold text-base transition-all shadow-lg shadow-emerald-200 hover:shadow-emerald-300 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                                type="submit"
                            >
                                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                                <span className="relative flex items-center justify-center gap-2">
                                    {isLoading ? (
                                        <>
                                            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                            Signing in...
                                        </>
                                    ) : (
                                        <>
                                            Login Portal
                                            <span className="material-symbols-outlined text-lg">arrow_forward</span>
                                        </>
                                    )}
                                </span>
                            </button>
                        </form>

                        {/* Register Link */}
                        <div className="mt-6 text-center">
                            <p className="text-sm text-slate-500">
                                Don't have an account?{' '}
                                <button
                                    onClick={() => onNavigate('register')}
                                    className="text-primary hover:text-primary-dark font-semibold transition-colors"
                                >
                                    Register
                                </button>
                            </p>
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                            <p className="text-xs text-slate-400">
                                Protected by <span className="text-slate-600 font-medium">ReCaptcha</span> and subject to the{' '}
                                <a className="text-slate-600 hover:text-primary hover:underline" href="#">Privacy Policy</a>.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Status Indicator */}
                <div className="w-full px-8 py-4 flex justify-center sm:justify-end">
                    <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm">
                        <div className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                        </div>
                        <span className="text-xs font-semibold text-slate-600 tracking-wide uppercase">System Online</span>
                    </div>
                </div>
            </div>

            {/* Forgot Password Modal */}
            {showForgotModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-slate-900">Reset Password</h2>
                            <button
                                onClick={() => setShowForgotModal(false)}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <p className="text-slate-500 mb-6">
                            Enter your email address and we'll send you instructions to reset your password.
                        </p>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all mb-4"
                        />
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowForgotModal(false)}
                                className="flex-1 py-3 rounded-xl border border-slate-200 font-medium hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    alert('Password reset instructions sent to your email!');
                                    setShowForgotModal(false);
                                }}
                                className="flex-1 py-3 rounded-xl bg-primary text-white font-medium hover:bg-emerald-600 transition-colors"
                            >
                                Send Reset Link
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
