/**
 * SampahIsasi Backend - Smart Trash Bin API
 * 
 * Receives YOLO inference results from webcam client
 * Stores detection metadata in MySQL
 * Prepares data for big data pipeline (Spark/HDFS)
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const { testConnection } = require('./config/database');
const detectionRoutes = require('./routes/detectionRoutes');
const bigDataService = require('./services/bigDataService');

const app = express();
const PORT = process.env.PORT || 4001;

// Middleware
app.use(cors({
    origin: ['http://localhost:4000', 'http://localhost:5173', 'http://localhost:3000'],
    credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} | ${req.method} ${req.path}`);
    next();
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: 'sampahisasi-backend',
        version: '1.0.0'
    });
});

// Big data status endpoint
app.get('/api/bigdata/status', (req, res) => {
    res.json({
        success: true,
        data: bigDataService.getStatus()
    });
});

// API Routes
app.use('/api/detections', detectionRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// Start server
async function startServer() {
    console.log('\n🗑️  SampahIsasi Backend - Smart Trash Bin API');
    console.log('━'.repeat(50));

    // Test database connection
    const dbConnected = await testConnection();

    // Initialize big data service
    await bigDataService.connect();

    // Start listening
    app.listen(PORT, () => {
        console.log('━'.repeat(50));
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📡 API Endpoints:`);
        console.log(`   POST   /api/detections        - Save detection`);
        console.log(`   GET    /api/detections        - Get all detections`);
        console.log(`   GET    /api/detections/latest - Get latest`);
        console.log(`   GET    /api/detections/stats  - Get statistics`);
        console.log(`   GET    /api/health            - Health check`);
        console.log(`   GET    /api/bigdata/status    - Big data status`);
        console.log('━'.repeat(50));

        if (!dbConnected) {
            console.log('\n⚠️  Warning: Database not connected. Run schema.sql first.');
            console.log('   mysql -u root -p < schema.sql\n');
        }
    });
}

startServer();
