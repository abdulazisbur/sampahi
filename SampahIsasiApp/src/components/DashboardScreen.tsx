import { useState, useEffect } from 'react';
import type { ScreenName } from '../types';
import { useAuth } from '../context/AuthContext';
import { apiService, type DetectionStats } from '../services/apiService';

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

interface InfoCardProps {
    icon: string;
    label: string;
    value: string;
    unit?: string;
    trend: string;
    trendPositive: boolean;
    isDanger?: boolean;
    extra?: React.ReactNode;
}

interface BarProps {
    value: string;
    height: string;
    day: string;
    isDanger?: boolean;
}

export default function DashboardScreen({ onNavigate }: Props) {
    const { user, logout } = useAuth();
    const [dateRange, setDateRange] = useState('Today');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [stats, setStats] = useState<DetectionStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [backendStatus, setBackendStatus] = useState<'connected' | 'disconnected'>('disconnected');

    // Fetch stats from backend
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const isHealthy = await apiService.healthCheck();
            setBackendStatus(isHealthy ? 'connected' : 'disconnected');


            const statsResponse = await apiService.getStats();
            if (statsResponse.success && statsResponse.data) {
                setStats(statsResponse.data);
            }
            // recentDetections logic removed to fix unused var error
            setLoading(false);
        };

        fetchData();
        const interval = setInterval(fetchData, 10000); // Refresh every 10s
        return () => clearInterval(interval);
    }, []);

    // Calculate derived stats
    const totalItems = stats?.total || 0;
    const organicCount = stats?.organic?.count || 0;
    const inorganicCount = stats?.inorganic?.count || 0;
    const organicPercent = totalItems > 0 ? Math.round((organicCount / totalItems) * 100) : 0;
    const inorganicPercent = totalItems > 0 ? Math.round((inorganicCount / totalItems) * 100) : 0;
    const avgConfidence = stats?.organic?.avg_confidence || stats?.inorganic?.avg_confidence || 0;

    const handleLogout = () => {
        logout();
        onNavigate('login');
    };

    return (
        <div className="bg-slate-50 text-slate-700 font-display min-h-screen flex flex-col overflow-x-hidden">
            {/* Header */}
            <header className="flex items-center justify-between whitespace-nowrap border-b border-slate-200 px-4 md:px-10 py-3 bg-white sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="size-8 text-primary">
                        <svg className="w-full h-full" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                            <path clipRule="evenodd" d="M24 4H6V17.3333V30.6667H24V44H42V30.6667V17.3333H24V4Z" fill="currentColor" fillRule="evenodd"></path>
                        </svg>
                    </div>
                    <h2 className="text-slate-900 text-lg font-bold leading-tight tracking-[-0.015em]">SampahIsasi</h2>
                </div>
                <div className="hidden md:flex flex-1 justify-end gap-8 items-center">
                    <div className="flex items-center gap-9">
                        <button onClick={() => onNavigate('dashboard')} className="text-primary text-sm font-bold">Dashboard</button>
                        <button onClick={() => onNavigate('live-detection')} className="text-slate-500 text-sm font-medium hover:text-primary transition-colors">Live Detection</button>
                        <button onClick={() => onNavigate('history')} className="text-slate-500 text-sm font-medium hover:text-primary transition-colors">History</button>
                        <button onClick={() => onNavigate('settings')} className="text-slate-500 text-sm font-medium hover:text-primary transition-colors">Settings</button>
                    </div>
                    <button onClick={() => setShowLogoutConfirm(true)} className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-9 px-4 bg-slate-100 text-slate-900 hover:bg-slate-200 text-sm font-bold transition-colors">
                        <span className="truncate">Log Out</span>
                    </button>
                    <button onClick={() => onNavigate('profile')} className="bg-center bg-no-repeat bg-cover rounded-full size-10 border-2 border-emerald-100 bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center text-white font-bold hover:scale-105 transition-transform">
                        {user?.fullName?.charAt(0).toUpperCase() || 'G'}
                    </button>
                </div>
                <button onClick={() => setMobileMenuOpen(true)} className="md:hidden text-slate-900 p-2 hover:bg-slate-100 rounded-lg transition-colors">
                    <span className="material-symbols-outlined">menu</span>
                </button>
            </header>

            {/* Mobile Menu Drawer */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
                    <div className="absolute right-0 top-0 h-full w-72 bg-white shadow-xl flex flex-col">
                        <div className="flex items-center justify-between p-4 border-b border-slate-100">
                            <span className="font-bold text-lg text-slate-900">Menu</span>
                            <button onClick={() => setMobileMenuOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>

                        {/* User Info */}
                        <div className="p-4 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-emerald-400 flex items-center justify-center text-white font-bold text-lg">
                                    {user?.fullName?.charAt(0).toUpperCase() || 'G'}
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-900">{user?.fullName || 'Guest User'}</p>
                                    <p className="text-sm text-slate-500">@{user?.username || 'guest'}</p>
                                </div>
                            </div>
                        </div>

                        <nav className="flex-1 p-4 space-y-1">
                            <MobileNavItem icon="dashboard" label="Dashboard" active onClick={() => { onNavigate('dashboard'); setMobileMenuOpen(false); }} />
                            <MobileNavItem icon="camera" label="Live Detection" onClick={() => { onNavigate('live-detection'); setMobileMenuOpen(false); }} />
                            <MobileNavItem icon="history" label="History" onClick={() => { onNavigate('history'); setMobileMenuOpen(false); }} />
                            <MobileNavItem icon="person" label="Profile" onClick={() => { onNavigate('profile'); setMobileMenuOpen(false); }} />
                            <MobileNavItem icon="settings" label="Settings" onClick={() => { onNavigate('settings'); setMobileMenuOpen(false); }} />
                        </nav>

                        <div className="p-4 border-t border-slate-100">
                            <button
                                onClick={() => { setMobileMenuOpen(false); setShowLogoutConfirm(true); }}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-red-50 text-red-600 font-medium hover:bg-red-100 transition-colors"
                            >
                                <span className="material-symbols-outlined">logout</span>
                                Log Out
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Logout Confirmation Modal */}
            {showLogoutConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                            <span className="material-symbols-outlined text-3xl text-red-600">logout</span>
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 mb-2">Confirm Logout</h2>
                        <p className="text-slate-500 mb-6">Are you sure you want to log out of your account?</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowLogoutConfirm(false)}
                                className="flex-1 py-3 rounded-xl border border-slate-200 font-medium hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleLogout}
                                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 transition-colors"
                            >
                                Log Out
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-8 py-8 flex flex-col gap-8">
                {/* Breadcrumb */}
                <div className="flex flex-wrap gap-2 items-center text-sm">
                    <a className="text-slate-500 hover:text-primary transition-colors font-medium" href="#">Dashboard</a>
                    <span className="text-slate-500 font-medium material-symbols-outlined text-[16px]">chevron_right</span>
                    <span className="text-slate-900 font-semibold">Statistics</span>
                </div>

                {/* Title & Controls */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="flex flex-col gap-2">
                        <h1 className="text-slate-900 text-3xl md:text-4xl font-black leading-tight tracking-tight">Waste Analytics</h1>
                        <p className="text-slate-500 text-lg font-normal">Real-time statistics on organic vs inorganic waste classification.</p>
                    </div>
                    <div className="flex flex-wrap items-end gap-3 w-full md:w-auto">
                        <div className="flex flex-col gap-1 w-full sm:w-auto">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Date Range</label>
                            <div className="flex items-center bg-white border border-slate-200 rounded-lg h-10 px-3 w-full sm:w-64 shadow-sm hover:border-primary transition-colors">
                                <span className="material-symbols-outlined text-slate-500 mr-2 text-[20px]">calendar_month</span>
                                <select
                                    className="bg-transparent border-none text-slate-900 text-sm focus:ring-0 w-full p-0 cursor-pointer font-medium outline-none"
                                    value={dateRange}
                                    onChange={(e) => setDateRange(e.target.value)}
                                >
                                    <option>Today</option>
                                    <option>This Week</option>
                                    <option>This Month</option>
                                </select>
                            </div>
                        </div>
                        <button className="h-10 px-6 bg-primary hover:bg-emerald-700 text-white font-bold text-sm rounded-lg flex items-center gap-2 transition-colors w-full sm:w-auto justify-center shadow-sm shadow-primary/30">
                            <span className="material-symbols-outlined text-[20px]">download</span>
                            Export Data
                        </button>
                    </div>
                </div>

                {/* Info Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <InfoCard
                        icon="eco"
                        label="Organic"
                        value={loading ? '...' : organicCount.toString()}
                        unit="items"
                        trend={`${organicPercent}%`}
                        trendPositive={true}
                    />
                    <InfoCard
                        icon="delete"
                        label="Inorganic"
                        value={loading ? '...' : inorganicCount.toString()}
                        unit="items"
                        trend={`${inorganicPercent}%`}
                        trendPositive={inorganicPercent < 50}
                        isDanger={inorganicPercent >= 50}
                    />
                    <InfoCard
                        icon="qr_code_scanner"
                        label="Total Scanned"
                        value={loading ? '...' : totalItems.toString()}
                        unit="items"
                        trend={backendStatus === 'connected' ? 'Live' : 'Offline'}
                        trendPositive={backendStatus === 'connected'}
                    />
                    <InfoCard
                        icon="speed"
                        label="Avg Confidence"
                        value={loading ? '...' : `${(avgConfidence * 100).toFixed(1)}%`}
                        trend={avgConfidence > 0.85 ? 'High' : avgConfidence > 0.7 ? 'Good' : 'Low'}
                        trendPositive={avgConfidence > 0.7}
                    />
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Waste Composition Donut */}
                    <div className="bg-white border border-slate-100 rounded-xl p-6 flex flex-col shadow-sm h-[420px]">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-slate-900 text-lg font-bold">Waste Composition</h3>
                            <button className="text-slate-500 hover:text-primary p-1 rounded-full hover:bg-slate-50 transition-colors">
                                <span className="material-symbols-outlined">more_horiz</span>
                            </button>
                        </div>
                        <div className="flex-1 flex items-center justify-center relative">
                            <div
                                className="relative w-56 h-56 rounded-full shadow-inner"
                                style={{ background: `conic-gradient(#10b981 0% ${organicPercent}%, #cbd5e1 ${organicPercent}% 100%)` }}
                            >
                                <div className="absolute inset-0 m-auto w-36 h-36 bg-white rounded-full flex flex-col items-center justify-center z-10 shadow-sm">
                                    <span className="text-3xl font-bold text-slate-900 tracking-tight">{loading ? '...' : totalItems}</span>
                                    <span className="text-xs text-slate-500 uppercase font-bold tracking-wide mt-1">Total Items</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-center gap-8 mt-6">
                            <div className="flex items-center gap-3">
                                <span className="w-3 h-3 rounded-full bg-primary shadow-sm ring-2 ring-emerald-50"></span>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">Organic</p>
                                    <p className="text-xs text-slate-500">{organicPercent}% ({organicCount})</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="w-3 h-3 rounded-full bg-slate-300 shadow-sm ring-2 ring-slate-50"></span>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">Inorganic</p>
                                    <p className="text-xs text-slate-500">{inorganicPercent}% ({inorganicCount})</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Plastic Usage Monitor Bar Chart */}
                    <div className="bg-white border border-slate-100 rounded-xl p-6 flex flex-col lg:col-span-2 shadow-sm relative overflow-hidden h-[420px]">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h3 className="text-slate-900 text-lg font-bold">Plastic Usage Monitor</h3>
                                <p className="text-sm text-slate-500 mt-1">Daily percentage of inorganic waste vs total</p>
                            </div>
                            <div className="flex items-center gap-2 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">
                                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                                <span className="text-xs text-red-600 font-bold uppercase tracking-wide">Limit: 40%</span>
                            </div>
                        </div>
                        <div className="flex-1 relative flex items-end justify-between gap-3 sm:gap-6 px-4 pt-4 pb-2 w-full">
                            <div className="absolute left-0 right-0 bottom-[40%] h-[1px] border-t border-dashed border-red-300 z-0 w-full pointer-events-none flex items-center justify-end">
                                <span className="text-[10px] text-red-400 font-bold bg-white px-1 -mt-2 mr-2">Threshold</span>
                            </div>

                            <Bar value="25%" height="25%" day="Mon" />
                            <Bar value="32%" height="32%" day="Tue" />
                            <Bar value="28%" height="28%" day="Wed" />
                            <Bar value="38%" height="38%" day="Thu" />
                            <Bar value="42%" height="42%" day="Fri" isDanger={true} />
                            <Bar value="35%" height="35%" day="Sat" />
                            <Bar value="30%" height="30%" day="Sun" />
                        </div>
                    </div>
                </div>

                {/* 7-Day Trend Chart Area */}
                <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm mb-20">
                    <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
                        <div>
                            <h3 className="text-slate-900 text-lg font-bold">7-Day Waste Trend</h3>
                            <p className="text-sm text-slate-500 mt-1">Daily volume trend by waste type (kg)</p>
                        </div>
                        <div className="flex gap-6">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-sm bg-primary opacity-80 ring-1 ring-offset-1 ring-primary/30"></span>
                                <span className="text-sm font-medium text-slate-700">Organic</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-sm bg-slate-400 opacity-80 ring-1 ring-offset-1 ring-slate-400/30"></span>
                                <span className="text-sm font-medium text-slate-700">Inorganic</span>
                            </div>
                        </div>
                    </div>
                    <div className="w-full h-[280px] bg-slate-50 rounded-lg flex items-center justify-center border border-dashed border-slate-300">
                        <div className="text-center">
                            <span className="material-symbols-outlined text-4xl text-slate-300 mb-2">show_chart</span>
                            <p className="text-slate-400 font-medium">Chart Visualization Placeholder</p>
                            <p className="text-sm text-slate-400 mt-1">Integrate Recharts or Chart.js for live data</p>
                        </div>
                    </div>
                </div>
            </main>

            {/* Alert Banner */}
            <div className="fixed bottom-6 left-0 right-0 mx-auto max-w-[900px] w-[95%] z-40">
                <div className="bg-red-50 text-red-900 rounded-xl px-6 py-4 shadow-lg border border-red-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-bounce-subtle">
                    <div className="flex items-start sm:items-center gap-4">
                        <div className="bg-white p-2 rounded-full shadow-sm">
                            <span className="material-symbols-outlined text-[24px] text-red-600">warning</span>
                        </div>
                        <div>
                            <h4 className="font-bold text-base leading-tight">Alert: Plastic usage exceeds 40% threshold!</h4>
                            <p className="text-sm font-medium opacity-90 leading-tight mt-1">Immediate action recommended to reduce inorganic waste output.</p>
                        </div>
                    </div>
                    <button className="w-full sm:w-auto bg-white text-red-700 border border-red-200 px-5 py-2.5 rounded-lg font-bold text-sm whitespace-nowrap hover:bg-red-50 transition-colors shadow-sm">
                        View Details
                    </button>
                </div>
            </div>
        </div>
    );
}

function MobileNavItem({ icon, label, active, onClick }: { icon: string; label: string; active?: boolean; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${active
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-slate-600 hover:bg-slate-100'
                }`}
        >
            <span className="material-symbols-outlined">{icon}</span>
            {label}
        </button>
    );
}

function InfoCard({ icon, label, value, unit, trend, trendPositive, isDanger, extra }: InfoCardProps) {
    const bgClass = isDanger ? "bg-white border-red-100 group hover:border-red-200" : "bg-white border-slate-100 hover:border-emerald-200";
    const iconBg = isDanger ? "bg-red-50 text-red-600" : "bg-emerald-50 text-primary";
    const trendClass = isDanger
        ? "text-red-600 bg-red-50 border-red-100"
        : (trendPositive ? "text-emerald-600 bg-emerald-50 border-emerald-100" : "text-red-600 bg-red-50 border-red-100");

    return (
        <div className={`border rounded-xl p-6 shadow-sm hover:shadow-md transition-all ${bgClass}`}>
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${iconBg}`}>
                    <span className="material-symbols-outlined text-[24px]">{icon}</span>
                </div>
                <span className={`flex items-center text-xs font-bold px-2.5 py-1 rounded-full border ${trendClass}`}>
                    {trend}
                </span>
            </div>
            <p className="text-slate-500 text-sm font-semibold uppercase tracking-wide">{label}</p>
            <div className="flex items-baseline mt-1">
                <p className="text-slate-900 text-3xl font-bold">{value}</p>
                {unit && <span className="text-lg font-medium text-slate-500 ml-1">{unit}</span>}
                {extra}
            </div>
        </div>
    );
}

function Bar({ value, height, day, isDanger }: BarProps) {
    const barColor = isDanger ? "bg-red-100 border-red-200" : "bg-slate-100 hover:bg-emerald-100";
    const textColor = isDanger ? "bg-red-600" : "bg-slate-800";

    return (
        <div className="flex flex-col items-center gap-3 flex-1 h-full justify-end group">
            <div className={`w-full max-w-[48px] rounded-t-lg relative transition-all duration-300 group-hover:scale-y-105 ${barColor}`} style={{ height }}>
                <div className={`opacity-0 group-hover:opacity-100 absolute -top-10 left-1/2 -translate-x-1/2 ${textColor} text-white text-xs font-bold py-1.5 px-3 rounded shadow-lg transition-opacity duration-200 z-10`}>
                    {value}
                </div>
            </div>
            <span className={`text-xs font-semibold ${isDanger ? "text-red-600" : "text-slate-500"}`}>{day}</span>
        </div>
    );
}
