/**
 * Detection Controller
 * HTTP request handlers for detection endpoints
 */
const detectionService = require('../services/detectionService');

class DetectionController {
    /**
     * POST /api/detections
     * Save new detection from YOLO inference
     */
    async createDetection(req, res) {
        try {
            const detection = await detectionService.saveDetection(req.body);

            res.status(201).json({
                success: true,
                message: 'Detection saved successfully',
                data: detection
            });
        } catch (error) {
            console.error('Create detection error:', error.message);

            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    }

    /**
     * GET /api/detections
     * Get all detections with pagination
     */
    async getAllDetections(req, res) {
        try {
            const result = await detectionService.getAllDetections({
                limit: req.query.limit,
                offset: req.query.offset
            });

            res.json({
                success: true,
                ...result
            });
        } catch (error) {
            console.error('Get detections error:', error.message);

            res.status(500).json({
                success: false,
                message: 'Failed to retrieve detections'
            });
        }
    }

    /**
     * GET /api/detections/latest
     * Get the most recent detection
     */
    async getLatestDetection(req, res) {
        try {
            const detection = await detectionService.getLatestDetection();

            if (!detection) {
                return res.status(404).json({
                    success: false,
                    message: 'No detections found'
                });
            }

            res.json({
                success: true,
                data: detection
            });
        } catch (error) {
            console.error('Get latest detection error:', error.message);

            res.status(500).json({
                success: false,
                message: 'Failed to retrieve latest detection'
            });
        }
    }

    /**
     * GET /api/detections/stats
     * Get detection statistics
     */
    async getStatistics(req, res) {
        try {
            const stats = await detectionService.getStatistics();

            res.json({
                success: true,
                data: stats
            });
        } catch (error) {
            console.error('Get statistics error:', error.message);

            res.status(500).json({
                success: false,
                message: 'Failed to retrieve statistics'
            });
        }
    }
}

module.exports = new DetectionController();
