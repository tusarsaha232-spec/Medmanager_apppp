-- Medical Prototype Database Schema
-- Run this script in MySQL to create the database and tables

CREATE DATABASE IF NOT EXISTS medical_prototype;
USE medical_prototype;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    employee_id VARCHAR(50),
    country VARCHAR(100),
    state VARCHAR(100),
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'manager', 'employee', 'manufacturer') DEFAULT 'employee',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE
);

-- Medicines table
CREATE TABLE IF NOT EXISTS medicines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('tablet', 'syrup', 'injection', 'capsule', 'cream', 'drops') NOT NULL,
    composition TEXT,
    batch_number VARCHAR(100),
    production_date DATE,
    expiry_date DATE,
    manufacture_date DATE,
    unit_price DECIMAL(10,2),
    price DECIMAL(10,2),
    stock_count INT DEFAULT 0,
    shelf_life INT,
    packaging_type VARCHAR(100),
    safety_instructions TEXT,
    description TEXT,
    more_information TEXT,
    manufacturer VARCHAR(255),
    manufacturer_id VARCHAR(100),
    added_by VARCHAR(255),
    qr_code_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_type (type),
    INDEX idx_expiry (expiry_date),
    INDEX idx_stock (stock_count)
);

-- Stock history table
CREATE TABLE IF NOT EXISTS stock_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_id INT,
    action ENUM('add', 'reduce', 'update') NOT NULL,
    quantity_change INT,
    previous_stock INT,
    new_stock INT,
    user_id INT,
    notes TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_medicine_id (medicine_id),
    INDEX idx_timestamp (timestamp)
);

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_action (action)
);

-- Distributions table
CREATE TABLE IF NOT EXISTS distributions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    medicine_id INT,
    quantity INT,
    purchaser_id VARCHAR(100),
    tracking_id VARCHAR(100) UNIQUE,
    status ENUM('pending', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    shipped_date TIMESTAMP NULL,
    delivered_date TIMESTAMP NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE,
    INDEX idx_tracking_id (tracking_id),
    INDEX idx_status (status)
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shop_id VARCHAR(100),
    medicine_name VARCHAR(255),
    customer_name VARCHAR(255),
    customer_phone VARCHAR(20),
    required_quantity INT,
    pickup_time VARCHAR(50),
    special_requests TEXT,
    status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
    booking_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_shop_id (shop_id),
    INDEX idx_status (status),
    INDEX idx_booking_date (booking_date)
);

-- Emergency contacts table
CREATE TABLE IF NOT EXISTS emergency_contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('hospital', 'pharmacy', 'ambulance') NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Health records table
CREATE TABLE IF NOT EXISTS health_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    document_type ENUM('prescription', 'report', 'history', 'other') NOT NULL,
    document_name VARCHAR(255),
    file_path VARCHAR(500),
    encrypted_data LONGTEXT,
    access_permissions JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_document_type (document_type)
);

-- Insert sample admin user
INSERT INTO users (full_name, email, phone, employee_id, password, role) 
VALUES ('StartUp Admin', 'admin@startup.com', '+1-555-0000', 'ADMIN001', '$2b$10$rQZ8kHWfQxwjQjQjQjQjQu', 'admin')
ON DUPLICATE KEY UPDATE full_name = full_name;

-- Insert sample emergency contacts
INSERT INTO emergency_contacts (name, type, phone, address) VALUES
('City General Hospital', 'hospital', '911', '123 Medical Center Dr, Healthcare City'),
('Emergency Pharmacy', 'pharmacy', '+1-555-MEDS', '456 Pharmacy Ave, Medicine Town'),
('Rapid Ambulance Service', 'ambulance', '911', 'Emergency Services Headquarters');

-- Create indexes for better performance
CREATE INDEX idx_medicines_search ON medicines(name, type, stock_count);
CREATE INDEX idx_expiry_alert ON medicines(expiry_date, stock_count);
CREATE INDEX idx_user_login ON users(email, full_name);

-- Create views for common queries
CREATE VIEW low_stock_medicines AS
SELECT * FROM medicines WHERE stock_count < 10 AND stock_count > 0;

CREATE VIEW expiring_medicines AS
SELECT * FROM medicines WHERE expiry_date <= DATE_ADD(CURDATE(), INTERVAL 14 DAY) AND expiry_date > CURDATE();

CREATE VIEW medicine_stats AS
SELECT 
    type,
    COUNT(*) as total_count,
    SUM(stock_count) as total_stock,
    AVG(unit_price) as avg_price
FROM medicines 
GROUP BY type;

-- Sample data insertion (will be handled by the application)
DELIMITER //
CREATE PROCEDURE InsertSampleMedicines()
BEGIN
    DECLARE i INT DEFAULT 1;
    DECLARE medicine_types VARCHAR(50);
    DECLARE type_array JSON DEFAULT JSON_ARRAY('tablet', 'syrup', 'injection', 'capsule', 'cream');
    
    WHILE i <= 100 DO
        SET medicine_types = JSON_UNQUOTE(JSON_EXTRACT(type_array, CONCAT('$[', FLOOR(RAND() * 5), ']')));
        
        INSERT INTO medicines (name, type, unit_price, stock_count, description, more_information, expiry_date, manufacture_date, batch_number, manufacturer)
        VALUES (
            CONCAT('Sample Medicine ', i),
            medicine_types,
            ROUND(RAND() * 50 + 5, 2),
            FLOOR(RAND() * 200 + 10),
            CONCAT('Description for medicine ', i),
            CONCAT('Additional information for medicine ', i),
            DATE_ADD(CURDATE(), INTERVAL FLOOR(RAND() * 365 + 30) DAY),
            DATE_SUB(CURDATE(), INTERVAL FLOOR(RAND() * 365) DAY),
            CONCAT('BATCH', LPAD(i, 6, '0')),
            'Sample Pharmaceuticals'
        );
        
        SET i = i + 1;
    END WHILE;
END //
DELIMITER ;

-- Call the procedure to insert sample data
-- CALL InsertSampleMedicines();