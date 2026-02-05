-- SampahIsasi Database Schema
-- Smart Trash Bin Detection Metadata Storage

CREATE DATABASE IF NOT EXISTS sampahisasi;
USE sampahisasi;

-- Main detections table
CREATE TABLE IF NOT EXISTS detections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    label ENUM('organic', 'inorganic') NOT NULL,
    confidence DECIMAL(5,4) NOT NULL COMMENT 'Value between 0 and 1',
    timestamp DATETIME NOT NULL COMMENT 'Detection timestamp from YOLO',
    source_camera VARCHAR(100) NOT NULL COMMENT 'Camera identifier',
    image_path VARCHAR(255) DEFAULT NULL COMMENT 'Path to captured image file',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_label (label),
    INDEX idx_timestamp (timestamp),
    INDEX idx_source_camera (source_camera)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optional: Table for big data export tracking
CREATE TABLE IF NOT EXISTS bigdata_exports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    detection_id INT NOT NULL,
    export_type ENUM('hdfs', 'spark', 'kafka') NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
    exported_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (detection_id) REFERENCES detections(id) ON DELETE CASCADE,
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
