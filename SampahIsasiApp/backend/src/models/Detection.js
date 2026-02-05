/**
 * Detection Model
 * Database operations for detections table
 */
const { pool } = require('../config/database');

class Detection {
    /**
     * Create new detection record
     * @param {Object} data - Detection data from YOLO
     * @returns {Promise<Object>} Created detection with ID
     */
    static async create(data) {
        const { label, confidence, timestamp, source_camera, image_path } = data;

        const [result] = await pool.execute(
            `INSERT INTO detections (label, confidence, timestamp, source_camera, image_path) 
             VALUES (?, ?, ?, ?, ?)`,
            [label, confidence, timestamp, source_camera, image_path || null]
        );

        return {
            id: result.insertId,
            label,
            confidence,
            timestamp,
            source_camera,
            image_path
        };
    }

    /**
     * Get all detections with pagination
     * @param {number} limit - Number of records
     * @param {number} offset - Offset for pagination
     * @returns {Promise<Array>} List of detections
     */
    static async findAll(limit = 100, offset = 0) {
        const [rows] = await pool.execute(
            `SELECT * FROM detections ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
            [limit.toString(), offset.toString()]
        );
        return rows;
    }

    /**
     * Get latest detection
     * @returns {Promise<Object|null>} Latest detection or null
     */
    static async findLatest() {
        const [rows] = await pool.execute(
            `SELECT * FROM detections ORDER BY timestamp DESC LIMIT 1`
        );
        return rows[0] || null;
    }

    /**
     * Get detections by label
     * @param {string} label - 'organic' or 'inorganic'
     * @returns {Promise<Array>} List of detections
     */
    static async findByLabel(label) {
        const [rows] = await pool.execute(
            `SELECT * FROM detections WHERE label = ? ORDER BY timestamp DESC`,
            [label]
        );
        return rows;
    }

    /**
     * Get detection count by label
     * @returns {Promise<Object>} Count statistics
     */
    static async getStats() {
        const [rows] = await pool.execute(
            `SELECT 
                label,
                COUNT(*) as count,
                AVG(confidence) as avg_confidence
             FROM detections 
             GROUP BY label`
        );

        const stats = {
            organic: { count: 0, avg_confidence: 0 },
            inorganic: { count: 0, avg_confidence: 0 },
            total: 0
        };

        rows.forEach(row => {
            stats[row.label] = {
                count: parseInt(row.count),
                avg_confidence: parseFloat(row.avg_confidence) || 0
            };
            stats.total += parseInt(row.count);
        });

        return stats;
    }
}

module.exports = Detection;
