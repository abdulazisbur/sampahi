/**
 * Detection Routes
 * API endpoints for detection operations
 */
const express = require('express');
const router = express.Router();
const detectionController = require('../controllers/detectionController');

// POST /api/detections - Save new detection
router.post('/', detectionController.createDetection);

// GET /api/detections - Get all detections
router.get('/', detectionController.getAllDetections);

// GET /api/detections/latest - Get latest detection
router.get('/latest', detectionController.getLatestDetection);

// GET /api/detections/stats - Get statistics
router.get('/stats', detectionController.getStatistics);

module.exports = router;
