/**
 * Detection Service
 * Business logic for detection operations
 */
const Detection = require('../models/Detection');
const bigDataService = require('./bigDataService');

class DetectionService {
    /**
     * Process and save detection from YOLO inference
     * @param {Object} detectionData - Data from YOLO
     * @returns {Promise<Object>} Saved detection
     */
    async saveDetection(detectionData) {
        // Validate required fields
        const { label, confidence, timestamp, source_camera } = detectionData;

        if (!label || !['organic', 'inorganic'].includes(label)) {
            throw new Error('Invalid label. Must be "organic" or "inorganic"');
        }

        if (confidence === undefined || confidence < 0 || confidence > 1) {
            throw new Error('Invalid confidence. Must be between 0 and 1');
        }

        if (!timestamp) {
            throw new Error('Timestamp is required');
        }

        if (!source_camera) {
            throw new Error('Source camera identifier is required');
        }

        // Save to database
        const detection = await Detection.create(detectionData);

        // Send to big data pipeline (async, non-blocking)
        bigDataService.sendToStream(detection).catch(err => {
            console.error('Big data stream error:', err.message);
        });

        return detection;
    }

    /**
     * Get all detections
     * @param {Object} options - Query options
     * @returns {Promise<Object>} Detections with metadata
     */
    async getAllDetections(options = {}) {
        const limit = Math.min(parseInt(options.limit) || 100, 1000);
        const offset = parseInt(options.offset) || 0;

        const detections = await Detection.findAll(limit, offset);
        const stats = await Detection.getStats();

        return {
            data: detections,
            pagination: {
                limit,
                offset,
                total: stats.total
            },
            stats
        };
    }

    /**
     * Get latest detection
     * @returns {Promise<Object|null>} Latest detection
     */
    async getLatestDetection() {
        return await Detection.findLatest();
    }

    /**
     * Get detection statistics
     * @returns {Promise<Object>} Statistics
     */
    async getStatistics() {
        return await Detection.getStats();
    }
}

module.exports = new DetectionService();
