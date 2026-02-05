import { useState, useEffect } from 'react';
import type { ScreenName } from '../types';
import { apiService, type Detection } from '../services/apiService';

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

export default function HistoryScreen({ onNavigate }: Props) {
    const [filter, setFilter] = useState<'all' | 'organic' | 'inorganic'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [detections, setDetections] = useState<Detection[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch detections from backend
    useEffect(() => {
        const fetchDetections = async () => {
            setLoading(true);
            const response = await apiService.getDetections(50);
            if (response.success && response.data) {
                setDetections(Array.isArray(response.data) ? response.data : []);
            }
            setLoading(false);
        };

        fetchDetections();
        const interval = setInterval(fetchDetections, 15000); // Refresh every 15s
        return () => clearInterval(interval);
    }, []);

    // Convert Detection to ClassificationResult-like format
    const historyData = detections.map(d => ({
        id: d.id.toString(),
        category: d.label.toLowerCase() as 'organic' | 'inorganic',
        subClass: d.source_camera || 'Unknown',
        confidence: d.confidence * 100,
        timestamp: new Date(d.timestamp),
    }));

    const filteredHistory = historyData.filter(item => {
        const matchesFilter = filter === 'all' || item.category === filter;
        const matchesSearch = item.subClass.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const formatTime = (date: Date) => {
        return new Intl.DateTimeFormat('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        }).format(date);
    };

    const formatDate = (date: Date) => {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) return 'Today';
        if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
        return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
    };

    // Group by date
    const groupedHistory = filteredHistory.reduce((groups, item) => {
        const dateKey = formatDate(item.timestamp);
        if (!groups[dateKey]) groups[dateKey] = [];
        groups[dateKey].push(item);
        return groups;
    }, {} as Record<string, typeof filteredHistory>);

    const totalScans = historyData.length;
    const organicCount = historyData.filter(h => h.category === 'organic').length;
    const inorganicCount = historyData.filter(h => h.category === 'inorganic').length;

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
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">Classification History</h1>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${loading ? 'bg-yellow-50 text-yellow-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    <span className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                    <span className="text-xs font-bold">{loading ? 'Loading...' : 'Live'}</span>
                </div>
            </header>

            <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-8 py-6">
                {/* Stats Summary */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalScans}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Total Scans</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                        <p className="text-2xl font-bold text-primary">{organicCount}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Organic</p>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                        <p className="text-2xl font-bold text-orange-500">{inorganicCount}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Inorganic</p>
                    </div>
                </div>

                {/* Search and Filter */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <div className="flex-1 relative">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                        <input
                            type="text"
                            placeholder="Search by item type..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-slate-900 dark:text-white"
                        />
                    </div>
                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                        {(['all', 'organic', 'inorganic'] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${filter === f
                                    ? 'bg-white dark:bg-slate-700 shadow-sm text-primary'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* History List */}
                <div className="space-y-6">
                    {Object.entries(groupedHistory).map(([date, items]) => (
                        <div key={date}>
                            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 px-1">
                                {date}
                            </h3>
                            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                                {items.map((item, idx) => (
                                    <div
                                        key={item.id}
                                        className={`flex items-center gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${idx !== items.length - 1 ? 'border-b border-slate-100 dark:border-slate-700' : ''
                                            }`}
                                    >
                                        <div
                                            className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.category === 'organic'
                                                ? 'bg-emerald-100 dark:bg-emerald-900/30'
                                                : 'bg-orange-100 dark:bg-orange-900/30'
                                                }`}
                                        >
                                            <span
                                                className={`material-symbols-outlined ${item.category === 'organic'
                                                    ? 'text-primary'
                                                    : 'text-orange-500'
                                                    }`}
                                            >
                                                {item.category === 'organic' ? 'compost' : 'recycling'}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="font-semibold text-slate-900 dark:text-white truncate">
                                                    {item.subClass}
                                                </p>
                                                <span
                                                    className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize ${item.category === 'organic'
                                                        ? 'bg-emerald-100 text-primary dark:bg-emerald-900/30'
                                                        : 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'
                                                        }`}
                                                >
                                                    {item.category}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                Confidence: {item.confidence.toFixed(1)}%
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                                {formatTime(item.timestamp)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}

                    {!loading && filteredHistory.length === 0 && (
                        <div className="text-center py-16">
                            <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600 mb-4">
                                history
                            </span>
                            <p className="text-slate-500 dark:text-slate-400">No classification history found</p>
                            <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">Go to Live Detection to start scanning!</p>
                        </div>
                    )}

                    {loading && filteredHistory.length === 0 && (
                        <div className="text-center py-16">
                            <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-slate-500 dark:text-slate-400">Loading history...</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
