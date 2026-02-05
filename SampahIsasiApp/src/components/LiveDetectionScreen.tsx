import { useState, useEffect, useCallback } from 'react';
import type { ScreenName } from '../types';
import { useCamera } from '../hooks/useCamera';
import { apiService, type DetectionPayload } from '../services/apiService';

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

interface DetectionResult {
    label: 'organic' | 'inorganic';
    confidence: number;
    subClass: string;
    processingTime: number;
}

// Mock classification - replace with TensorFlow.js/YOLO in production
function mockClassify(): DetectionResult {
    const isOrganic = Math.random() > 0.5;
    const organicClasses = ['Food Waste', 'Fruit Peel', 'Vegetable Scraps', 'Leaves', 'Paper'];
    const inorganicClasses = ['Plastic Bottle', 'Metal Can', 'Glass Bottle', 'Plastic Bag', 'Cardboard'];

    return {
        label: isOrganic ? 'organic' : 'inorganic',
        confidence: 0.85 + Math.random() * 0.14, // 85-99%
        subClass: isOrganic
            ? organicClasses[Math.floor(Math.random() * organicClasses.length)]
            : inorganicClasses[Math.floor(Math.random() * inorganicClasses.length)],
        processingTime: 30 + Math.floor(Math.random() * 50) // 30-80ms
    };
}

export default function LiveDetectionScreen({ onNavigate }: Props) {
    const [detectionMode, setDetectionMode] = useState<'auto' | 'manual'>('auto');
    const [isScanning, setIsScanning] = useState(false);
    const [detection, setDetection] = useState<DetectionResult | null>(null);
    const [dailyStats, setDailyStats] = useState({ organic: 0, inorganic: 0 });
    const [backendStatus, setBackendStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');

    const { videoRef, canvasRef, isStreaming, error: cameraError, startCamera, stopCamera } = useCamera();

    // Check backend connection
    useEffect(() => {
        const checkBackend = async () => {
            const isHealthy = await apiService.healthCheck();
            setBackendStatus(isHealthy ? 'connected' : 'disconnected');
        };
        checkBackend();
        const interval = setInterval(checkBackend, 30000);
        return () => clearInterval(interval);
    }, []);

    // Load stats from backend
    useEffect(() => {
        const loadStats = async () => {
            const response = await apiService.getStats();
            if (response.success && response.data) {
                setDailyStats({
                    organic: response.data.organic?.count || 0,
                    inorganic: response.data.inorganic?.count || 0
                });
            }
        };
        loadStats();
    }, []);

    // Send detection to backend
    const saveDetection = useCallback(async (result: DetectionResult) => {
        const payload: DetectionPayload = {
            label: result.label,
            confidence: result.confidence,
            timestamp: new Date().toISOString(),
            source_camera: 'webcam_01'
        };

        const response = await apiService.saveDetection(payload);
        if (response.success) {
            // Update local stats
            setDailyStats(prev => ({
                ...prev,
                [result.label]: prev[result.label] + 1
            }));
        }
    }, []);

    // Auto detection loop
    useEffect(() => {
        if (!isScanning || !isStreaming || detectionMode !== 'auto') return;

        const intervalId = setInterval(() => {
            const result = mockClassify();
            setDetection(result);
            saveDetection(result);
        }, 2000); // Classify every 2 seconds

        return () => clearInterval(intervalId);
    }, [isScanning, isStreaming, detectionMode, saveDetection]);

    // Handle camera toggle
    const handleCameraToggle = async () => {
        if (isStreaming) {
            stopCamera();
            setIsScanning(false);
        } else {
            await startCamera();
        }
    };

    // Handle scanning toggle
    const handleScanToggle = () => {
        if (!isStreaming) {
            startCamera().then(() => setIsScanning(true));
        } else {
            setIsScanning(!isScanning);
        }
    };

    // Manual capture
    const handleManualCapture = () => {
        if (!isStreaming) {
            startCamera();
            return;
        }
        const result = mockClassify();
        setDetection(result);
        saveDetection(result);
    };

    return (
        <div className="bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-display transition-colors duration-200 min-h-screen">
            <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <span className="material-symbols-outlined text-primary text-3xl">recycling</span>
                        <span className="text-xl font-bold tracking-tight">SampahIsasi</span>
                    </div>
                    <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-500 dark:text-slate-400">
                        <button onClick={() => onNavigate('dashboard')} className="hover:text-primary transition-colors hover:cursor-pointer bg-transparent border-none p-0 font-inherit">Home</button>
                        <button onClick={() => onNavigate('live-detection')} className="text-primary hover:cursor-pointer bg-transparent border-none p-0 font-inherit">Live Classify</button>
                        <button className="hover:text-primary transition-colors" onClick={() => onNavigate('history')}>History</button>
                        <button className="hover:text-primary transition-colors" onClick={() => onNavigate('settings')}>Settings</button>
                    </div>
                    <div className="flex items-center space-x-4">
                        {/* Backend status indicator */}
                        <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${backendStatus === 'connected' ? 'bg-emerald-100 text-emerald-700' :
                                backendStatus === 'disconnected' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'
                            }`}>
                            <span className={`w-2 h-2 rounded-full ${backendStatus === 'connected' ? 'bg-emerald-500' :
                                    backendStatus === 'disconnected' ? 'bg-red-500' : 'bg-slate-400 animate-pulse'
                                }`}></span>
                            {backendStatus === 'connected' ? 'API' : backendStatus === 'disconnected' ? 'Offline' : '...'}
                        </div>
                        <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" onClick={() => onNavigate('profile')}>
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-emerald-400 overflow-hidden ring-2 ring-primary/20 flex items-center justify-center text-white font-bold">G</div>
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">AR-Powered Live Detection</h1>
                        <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-2xl">Real-time organic vs inorganic waste detection powered by AI. Switch modes for manual capture.</p>
                    </div>
                    <div className="flex bg-slate-100 dark:bg-slate-800/50 p-1 rounded-lg border border-slate-200 dark:border-slate-700 self-start md:self-end">
                        <button
                            onClick={() => setDetectionMode('auto')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${detectionMode === 'auto'
                                ? 'bg-white dark:bg-slate-700 shadow-sm text-primary'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                                }`}
                        >
                            <span className="material-symbols-outlined text-base">smart_toy</span>
                            Auto Detection
                        </button>
                        <button
                            onClick={() => setDetectionMode('manual')}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${detectionMode === 'manual'
                                ? 'bg-white dark:bg-slate-700 shadow-sm text-primary'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                                }`}
                        >
                            <span className="material-symbols-outlined text-base">center_focus_strong</span>
                            Manual Detection
                        </button>
                    </div>
                </div>

                {/* Camera View */}
                <div className="relative w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 group">
                    {/* Video element for camera feed */}
                    <video
                        ref={videoRef}
                        className={`absolute inset-0 w-full h-full object-cover ${isStreaming ? 'block' : 'hidden'}`}
                        playsInline
                        muted
                    />
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Placeholder when camera is off */}
                    {!isStreaming && (
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                            <div className="text-center">
                                <span className="material-symbols-outlined text-6xl text-slate-600 mb-4">videocam</span>
                                <p className="text-slate-500">{cameraError || 'Camera feed will appear here'}</p>
                                <button
                                    onClick={handleCameraToggle}
                                    className="mt-4 px-6 py-2 bg-primary hover:bg-emerald-600 text-white rounded-lg transition-colors"
                                >
                                    Start Camera
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Scanning overlay */}
                    {isStreaming && (
                        <>
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-slate-900/40"></div>
                            <div className="absolute inset-0 p-8 flex flex-col justify-between z-10">
                                <div className="flex justify-between">
                                    <div className="w-16 h-16 border-t-4 border-l-4 border-primary rounded-tl-3xl shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
                                    <div className="w-16 h-16 border-t-4 border-r-4 border-primary rounded-tr-3xl shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
                                </div>
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-96 border-2 border-primary/60 rounded-xl bg-primary/5 backdrop-blur-[2px] shadow-glow flex flex-col items-center justify-start">
                                    {isScanning && <div className="scan-line"></div>}
                                    <div className="mt-[-30px] bg-primary/20 backdrop-blur-md px-3 py-1 rounded-full border border-primary/40 text-emerald-50 text-sm font-medium flex items-center gap-2 shadow-lg">
                                        <span className={`w-2 h-2 rounded-full ${isScanning ? 'bg-primary animate-pulse' : 'bg-slate-400'}`}></span>
                                        {isScanning && detection ? `Detected: ${detection.label === 'organic' ? 'Organic' : 'Inorganic'}` : 'Waiting...'}
                                    </div>
                                </div>
                                <div className="flex justify-between items-end">
                                    <div className="w-16 h-16 border-b-4 border-l-4 border-primary rounded-bl-3xl shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
                                    <div className="w-16 h-16 border-b-4 border-r-4 border-primary rounded-br-3xl shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Neural Process */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-full">
                        <h3 className="font-semibold text-lg mb-4">Neural Process</h3>
                        <div className="bg-slate-900 rounded-xl flex-grow relative overflow-hidden h-64 lg:h-auto min-h-[240px] flex items-center justify-center">
                            <div className="relative w-full h-full p-4">
                                <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-primary rounded-full shadow-glow neural-node" style={{ animationDelay: '0s' }}></div>
                                <div className="absolute top-1/3 left-2/3 w-2 h-2 bg-emerald-300 rounded-full shadow-glow neural-node" style={{ animationDelay: '0.5s' }}></div>
                                <div className="absolute top-2/3 left-1/3 w-4 h-4 bg-primary rounded-full shadow-glow neural-node" style={{ animationDelay: '1s' }}></div>
                                <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-emerald-300 rounded-full shadow-glow neural-node" style={{ animationDelay: '1.5s' }}></div>
                                <div className="absolute bottom-1/4 right-1/4 w-3 h-3 bg-primary rounded-full shadow-glow neural-node" style={{ animationDelay: '0.2s' }}></div>
                                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
                                    <line stroke="#10b981" strokeWidth="1" x1="25%" x2="66%" y1="25%" y2="33%"></line>
                                    <line stroke="#10b981" strokeWidth="1" x1="25%" x2="33%" y1="25%" y2="66%"></line>
                                    <line stroke="#10b981" strokeWidth="1" x1="66%" x2="50%" y1="33%" y2="50%"></line>
                                    <line stroke="#10b981" strokeWidth="1" x1="33%" x2="50%" y1="66%" y2="50%"></line>
                                    <line stroke="#10b981" strokeWidth="1" x1="50%" x2="75%" y1="50%" y2="75%"></line>
                                    <line stroke="#10b981" strokeWidth="1" x1="33%" x2="75%" y1="66%" y2="75%"></line>
                                </svg>
                            </div>
                        </div>
                        <div className="mt-6 space-y-3">
                            {detectionMode === 'auto' ? (
                                <button
                                    onClick={handleScanToggle}
                                    className={`w-full py-3 font-medium rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group ${isScanning
                                        ? 'bg-primary hover:bg-emerald-600 text-white shadow-emerald-500/20'
                                        : 'bg-slate-800 hover:bg-slate-700 text-white'
                                        }`}
                                >
                                    <span className={`w-2 h-2 rounded-full ${isScanning ? 'bg-white animate-pulse group-hover:bg-emerald-100' : 'bg-slate-400'}`}></span>
                                    {isScanning ? 'Stop Scanning' : 'Start Scanning'}
                                </button>
                            ) : (
                                <button
                                    onClick={handleManualCapture}
                                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-sm">camera</span>
                                    Capture &amp; Analyze
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Analysis Result */}
                    <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center gap-2 mb-6">
                            <span className="material-symbols-outlined text-primary">analytics</span>
                            <h3 className="font-semibold text-lg">Analysis Result</h3>
                        </div>
                        <div className="space-y-8">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Detected Category</p>
                                    <h2 className={`text-4xl md:text-5xl font-bold ${detection?.label === 'organic' ? 'text-emerald-500' : 'text-primary'}`}>
                                        {detection ? (detection.label === 'organic' ? 'Organic' : 'Inorganic') : 'Waiting...'}
                                    </h2>
                                </div>
                                <div className="w-12 h-12 rounded-full border-2 border-primary/30 flex items-center justify-center text-primary">
                                    <span className="material-symbols-outlined">recycling</span>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-sm text-slate-500 dark:text-slate-400">AI Confidence Score</span>
                                    <span className="text-2xl font-bold text-slate-800 dark:text-white">
                                        {detection ? `${(detection.confidence * 100).toFixed(1)}%` : '--'}
                                    </span>
                                </div>
                                <div className="h-3 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-emerald-400 to-primary rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-500"
                                        style={{ width: detection ? `${detection.confidence * 100}%` : '0%' }}
                                    ></div>
                                </div>
                                <div className="flex justify-between mt-1 text-[10px] text-slate-400 uppercase tracking-wider">
                                    <span>Low</span>
                                    <span>High</span>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Sub-Class</p>
                                    <p className="text-lg font-semibold text-slate-900 dark:text-white">{detection?.subClass || '--'}</p>
                                </div>
                                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Processing Time</p>
                                    <p className="text-lg font-semibold text-slate-900 dark:text-white">{detection ? `${detection.processingTime}ms` : '--'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Daily Summary */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-primary flex items-center justify-center">
                            <span className="material-symbols-outlined">calendar_today</span>
                        </div>
                        <div>
                            <h3 className="font-semibold text-slate-900 dark:text-white">Daily Summary</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Today's classification statistics</p>
                        </div>
                    </div>
                    <div className="flex gap-4 w-full md:w-auto">
                        <div className="flex-1 md:flex-none flex items-center gap-3 px-6 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Organic</p>
                                <p className="text-xl font-bold text-slate-900 dark:text-white">{dailyStats.organic}</p>
                            </div>
                        </div>
                        <div className="flex-1 md:flex-none flex items-center gap-3 px-6 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                            <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Inorganic</p>
                                <p className="text-xl font-bold text-slate-900 dark:text-white">{dailyStats.inorganic}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="mt-12 border-t border-slate-200 dark:border-slate-700 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                <p>© 2026 SampahIsasi. All rights reserved.</p>
            </footer>
        </div>
    );
}
