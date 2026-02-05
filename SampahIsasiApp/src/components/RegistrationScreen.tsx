import { useState } from 'react';
import type { ScreenName, RegisterFormData, FormErrors } from '../types';
import { useAuth } from '../context/AuthContext';

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

export default function RegistrationScreen({ onNavigate }: Props) {
    const { register, isLoading } = useAuth();
    const [formData, setFormData] = useState<RegisterFormData>({
        fullName: '',
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
        role: 'operator',
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required';
        }
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }
        if (!formData.username.trim()) {
            newErrors.username = 'Username is required';
        } else if (formData.username.length < 3) {
            newErrors.username = 'Username must be at least 3 characters';
        }
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const getPasswordStrength = (): { level: number; text: string; color: string } => {
        const password = formData.password;
        if (!password) return { level: 0, text: '', color: '' };

        let score = 0;
        if (password.length >= 8) score++;
        if (password.length >= 12) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        if (score <= 1) return { level: 1, text: 'Weak', color: 'bg-red-500' };
        if (score <= 2) return { level: 2, text: 'Fair', color: 'bg-orange-500' };
        if (score <= 3) return { level: 3, text: 'Good', color: 'bg-yellow-500' };
        if (score <= 4) return { level: 4, text: 'Strong', color: 'bg-emerald-400' };
        return { level: 5, text: 'Very Strong', color: 'bg-primary' };
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        const success = await register(formData);
        if (success) {
            onNavigate('dashboard');
        }
    };

    const passwordStrength = getPasswordStrength();

    return (
        <div className="font-display bg-background-light text-text-dark min-h-screen selection:bg-primary selection:text-white overflow-x-hidden">
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-white">
                <div className="absolute inset-0 bg-eco-gradient"></div>
                <div className="absolute top-[-5%] left-[5%] w-[400px] h-[400px] bg-emerald-100/40 rounded-full blur-[80px]"></div>
                <div className="absolute bottom-[-5%] right-[5%] w-[500px] h-[500px] bg-green-50/60 rounded-full blur-[80px]"></div>
            </div>
            <div className="relative z-10 flex flex-col min-h-screen">
                <div className="w-full px-8 py-6 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary">
                            <span className="material-symbols-outlined text-xl">eco</span>
                        </div>
                        <span className="font-bold text-lg tracking-tight text-slate-800">SampahIsasi</span>
                    </div>
                    <div className="hidden sm:block text-xs text-slate-400 font-mono tracking-wider uppercase">Join the Movement</div>
                </div>
                <div className="flex-1 flex items-center justify-center p-4 md:p-8">
                    <div className="w-full max-w-[480px] bg-white shadow-soft border border-slate-100 rounded-3xl p-6 sm:p-10 transition-all duration-300">
                        <div className="flex flex-col items-center text-center mb-8 gap-3">
                            <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-emerald-50 text-primary border border-emerald-100 shadow-sm">
                                <span className="material-symbols-outlined text-3xl">potted_plant</span>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-1">Create Account</h1>
                                <p className="text-sm text-slate-500">Join our smart waste classification network</p>
                            </div>
                        </div>
                        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                            {/* Role Selector */}
                            <div className="p-1 bg-slate-50 rounded-xl border border-slate-200 flex relative mb-2">
                                <div className="relative flex-1">
                                    <input
                                        className="peer sr-only"
                                        id="role-admin"
                                        name="role"
                                        type="radio"
                                        value="admin"
                                        checked={formData.role === 'admin'}
                                        onChange={() => setFormData({ ...formData, role: 'admin' })}
                                    />
                                    <label className="flex items-center justify-center w-full py-2 px-3 text-xs font-medium text-slate-500 rounded-lg cursor-pointer transition-all duration-200 hover:text-slate-700 peer-checked:bg-white peer-checked:text-primary peer-checked:shadow-sm peer-checked:font-semibold" htmlFor="role-admin">
                                        <span className="material-symbols-outlined text-[16px] mr-2">admin_panel_settings</span>
                                        Admin
                                    </label>
                                </div>
                                <div className="relative flex-1">
                                    <input
                                        className="peer sr-only"
                                        id="role-operator"
                                        name="role"
                                        type="radio"
                                        value="operator"
                                        checked={formData.role === 'operator'}
                                        onChange={() => setFormData({ ...formData, role: 'operator' })}
                                    />
                                    <label className="flex items-center justify-center w-full py-2 px-3 text-xs font-medium text-slate-500 rounded-lg cursor-pointer transition-all duration-200 hover:text-slate-700 peer-checked:bg-white peer-checked:text-primary peer-checked:shadow-sm peer-checked:font-semibold" htmlFor="role-operator">
                                        <span className="material-symbols-outlined text-[16px] mr-2">engineering</span>
                                        Operator
                                    </label>
                                </div>
                            </div>

                            <div className="space-y-3 max-h-[400px] overflow-y-auto px-1 custom-scrollbar">
                                {/* Full Name */}
                                <div>
                                    <div className={`group input-focus-ring rounded-xl bg-white border transition-all hover:border-slate-300 ${errors.fullName ? 'border-red-300' : 'border-slate-200'}`}>
                                        <label className="flex items-center px-4 h-12 cursor-text">
                                            <span className="material-symbols-outlined text-slate-400 mr-3 group-focus-within:text-primary transition-colors text-[20px]">person</span>
                                            <div className="flex-1 flex flex-col justify-center h-full relative">
                                                <input
                                                    className="w-full bg-transparent border-none p-0 text-slate-900 placeholder-transparent focus:ring-0 text-sm peer pt-4 pb-1 h-full outline-none"
                                                    id="fullname"
                                                    placeholder="Full Name"
                                                    type="text"
                                                    value={formData.fullName}
                                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                                />
                                                <span className="absolute text-[10px] text-slate-400 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-[14px] peer-focus:top-[4px] peer-focus:text-[10px] peer-focus:text-primary pointer-events-none top-[4px]">Full Name</span>
                                            </div>
                                        </label>
                                    </div>
                                    {errors.fullName && <p className="text-red-500 text-xs mt-1 ml-1">{errors.fullName}</p>}
                                </div>

                                {/* Email */}
                                <div>
                                    <div className={`group input-focus-ring rounded-xl bg-white border transition-all hover:border-slate-300 ${errors.email ? 'border-red-300' : 'border-slate-200'}`}>
                                        <label className="flex items-center px-4 h-12 cursor-text">
                                            <span className="material-symbols-outlined text-slate-400 mr-3 group-focus-within:text-primary transition-colors text-[20px]">mail</span>
                                            <div className="flex-1 flex flex-col justify-center h-full relative">
                                                <input
                                                    className="w-full bg-transparent border-none p-0 text-slate-900 placeholder-transparent focus:ring-0 text-sm peer pt-4 pb-1 h-full outline-none"
                                                    id="email"
                                                    placeholder="Email"
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                />
                                                <span className="absolute text-[10px] text-slate-400 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-[14px] peer-focus:top-[4px] peer-focus:text-[10px] peer-focus:text-primary pointer-events-none top-[4px]">Email</span>
                                            </div>
                                        </label>
                                    </div>
                                    {errors.email && <p className="text-red-500 text-xs mt-1 ml-1">{errors.email}</p>}
                                </div>

                                {/* Username */}
                                <div>
                                    <div className={`group input-focus-ring rounded-xl bg-white border transition-all hover:border-slate-300 ${errors.username ? 'border-red-300' : 'border-slate-200'}`}>
                                        <label className="flex items-center px-4 h-12 cursor-text">
                                            <span className="material-symbols-outlined text-slate-400 mr-3 group-focus-within:text-primary transition-colors text-[20px]">alternate_email</span>
                                            <div className="flex-1 flex flex-col justify-center h-full relative">
                                                <input
                                                    className="w-full bg-transparent border-none p-0 text-slate-900 placeholder-transparent focus:ring-0 text-sm peer pt-4 pb-1 h-full outline-none"
                                                    id="username"
                                                    placeholder="Username"
                                                    type="text"
                                                    value={formData.username}
                                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                                />
                                                <span className="absolute text-[10px] text-slate-400 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-[14px] peer-focus:top-[4px] peer-focus:text-[10px] peer-focus:text-primary pointer-events-none top-[4px]">Username</span>
                                            </div>
                                        </label>
                                    </div>
                                    {errors.username && <p className="text-red-500 text-xs mt-1 ml-1">{errors.username}</p>}
                                </div>

                                {/* Password */}
                                <div>
                                    <div className={`group input-focus-ring rounded-xl bg-white border transition-all hover:border-slate-300 relative ${errors.password ? 'border-red-300' : 'border-slate-200'}`}>
                                        <label className="flex items-center px-4 h-12 cursor-text">
                                            <span className="material-symbols-outlined text-slate-400 mr-3 group-focus-within:text-primary transition-colors text-[20px]">lock</span>
                                            <div className="flex-1 flex flex-col justify-center h-full relative">
                                                <input
                                                    className="w-full bg-transparent border-none p-0 text-slate-900 placeholder-transparent focus:ring-0 text-sm peer pt-4 pb-1 h-full pr-10 outline-none"
                                                    id="password"
                                                    placeholder="Password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    value={formData.password}
                                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                />
                                                <span className="absolute text-[10px] text-slate-400 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-[14px] peer-focus:top-[4px] peer-focus:text-[10px] peer-focus:text-primary pointer-events-none top-[4px]">Password</span>
                                            </div>
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            <span className="material-symbols-outlined text-[20px]">
                                                {showPassword ? 'visibility_off' : 'visibility'}
                                            </span>
                                        </button>
                                    </div>
                                    {/* Password Strength Indicator */}
                                    {formData.password && (
                                        <div className="mt-2">
                                            <div className="flex gap-1 mb-1">
                                                {[1, 2, 3, 4, 5].map((level) => (
                                                    <div
                                                        key={level}
                                                        className={`h-1 flex-1 rounded-full transition-colors ${level <= passwordStrength.level ? passwordStrength.color : 'bg-slate-200'
                                                            }`}
                                                    />
                                                ))}
                                            </div>
                                            <p className="text-xs text-slate-500">
                                                Password strength: <span className="font-medium">{passwordStrength.text}</span>
                                            </p>
                                        </div>
                                    )}
                                    {errors.password && <p className="text-red-500 text-xs mt-1 ml-1">{errors.password}</p>}
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <div className={`group input-focus-ring rounded-xl bg-white border transition-all hover:border-slate-300 relative ${errors.confirmPassword ? 'border-red-300' : 'border-slate-200'}`}>
                                        <label className="flex items-center px-4 h-12 cursor-text">
                                            <span className="material-symbols-outlined text-slate-400 mr-3 group-focus-within:text-primary transition-colors text-[20px]">lock_reset</span>
                                            <div className="flex-1 flex flex-col justify-center h-full relative">
                                                <input
                                                    className="w-full bg-transparent border-none p-0 text-slate-900 placeholder-transparent focus:ring-0 text-sm peer pt-4 pb-1 h-full pr-10 outline-none"
                                                    id="confirm-password"
                                                    placeholder="Confirm Password"
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    value={formData.confirmPassword}
                                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                                />
                                                <span className="absolute text-[10px] text-slate-400 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-[14px] peer-focus:top-[4px] peer-focus:text-[10px] peer-focus:text-primary pointer-events-none top-[4px]">Confirm Password</span>
                                            </div>
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            <span className="material-symbols-outlined text-[20px]">
                                                {showConfirmPassword ? 'visibility_off' : 'visibility'}
                                            </span>
                                        </button>
                                    </div>
                                    {errors.confirmPassword && <p className="text-red-500 text-xs mt-1 ml-1">{errors.confirmPassword}</p>}
                                </div>
                            </div>

                            <div className="mt-4">
                                <button
                                    disabled={isLoading}
                                    className="relative overflow-hidden group w-full h-12 rounded-xl bg-primary hover:bg-emerald-600 text-white font-semibold text-base transition-all shadow-lg shadow-emerald-200 hover:shadow-emerald-300 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                                    type="submit"
                                >
                                    <span className="relative flex items-center justify-center gap-2">
                                        {isLoading ? (
                                            <>
                                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                                Creating Account...
                                            </>
                                        ) : (
                                            <>
                                                Create Account
                                                <span className="material-symbols-outlined text-lg">person_add</span>
                                            </>
                                        )}
                                    </span>
                                </button>
                            </div>
                        </form>
                        <div className="mt-6 text-center">
                            <p className="text-sm text-slate-500">
                                Already have an account?{' '}
                                <button
                                    onClick={() => onNavigate('login')}
                                    className="text-primary hover:text-primary-dark font-semibold transition-colors"
                                >
                                    Login
                                </button>
                            </p>
                        </div>
                        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                            <p className="text-[10px] text-slate-400 leading-relaxed">
                                By signing up, you agree to our{' '}
                                <a className="text-slate-600 hover:text-primary hover:underline" href="#">Terms of Service</a>{' '}
                                and{' '}
                                <a className="text-slate-600 hover:text-primary hover:underline" href="#">Privacy Policy</a>.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="w-full px-8 py-4 flex justify-center sm:justify-end">
                    <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm">
                        <div className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase">Nodes Connected</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
