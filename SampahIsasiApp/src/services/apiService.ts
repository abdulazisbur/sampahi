/**
 * API Service
 * Handles communication with backend API
 */

const API_BASE_URL = 'http://localhost:4001/api';

export interface DetectionPayload {
    label: 'organic' | 'inorganic';
    confidence: number;
    timestamp: string;
    source_camera: string;
    image_path?: string;
}

export interface Detection extends DetectionPayload {
    id: number;
    created_at: string;
}

export interface DetectionStats {
    organic: { count: number; avg_confidence: number };
    inorganic: { count: number; avg_confidence: number };
    total: number;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data?: T;
}

class ApiService {
    /**
     * Health check
     */
    async healthCheck(): Promise<boolean> {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            const data = await response.json();
            return data.status === 'ok';
        } catch {
            return false;
        }
    }

    /**
     * Save detection result from YOLO inference
     */
    async saveDetection(detection: DetectionPayload): Promise<ApiResponse<Detection>> {
        try {
            const response = await fetch(`${API_BASE_URL}/detections`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(detection),
            });
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, message: 'Network error' };
        }
    }

    /**
     * Get all detections
     */
    async getDetections(limit = 100, offset = 0): Promise<ApiResponse<Detection[]> & { stats?: DetectionStats }> {
        try {
            const response = await fetch(`${API_BASE_URL}/detections?limit=${limit}&offset=${offset}`);
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, message: 'Network error' };
        }
    }

    /**
     * Get latest detection
     */
    async getLatestDetection(): Promise<ApiResponse<Detection>> {
        try {
            const response = await fetch(`${API_BASE_URL}/detections/latest`);
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, message: 'Network error' };
        }
    }

    /**
     * Get detection statistics
     */
    async getStats(): Promise<ApiResponse<DetectionStats>> {
        try {
            const response = await fetch(`${API_BASE_URL}/detections/stats`);
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, message: 'Network error' };
        }
    }

    /**
     * Get big data pipeline status
     */
    async getBigDataStatus(): Promise<ApiResponse<{ connected: boolean; queueSize: number }>> {
        try {
            const response = await fetch(`${API_BASE_URL}/bigdata/status`);
            return await response.json();
        } catch {
            return { success: false, message: 'Network error' };
        }
    }
}

export const apiService = new ApiService();
export default apiService;
