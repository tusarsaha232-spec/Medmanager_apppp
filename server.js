const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const QRCode = require('qrcode');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'frontend')));
app.use(session({
    secret: 'medical-prototype-secret',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 15 * 60 * 1000 } // 15 minutes
}));

// Set EJS as template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Database connection
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'medical_prototype'
});

// Connect to database
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        // For demo purposes, we'll continue without DB
        console.log('Running in demo mode without database');
    } else {
        console.log('Connected to MySQL database');
        initializeDatabase();
    }
});

// Initialize database with sample data
function initializeDatabase() {
    // Create tables if they don't exist
    const createTables = `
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
            last_login TIMESTAMP NULL
        );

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
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS stock_history (
            id INT AUTO_INCREMENT PRIMARY KEY,
            medicine_id INT,
            action ENUM('add', 'reduce', 'update') NOT NULL,
            quantity_change INT,
            previous_stock INT,
            new_stock INT,
            user_id INT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (medicine_id) REFERENCES medicines(id),
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS audit_logs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            action VARCHAR(100) NOT NULL,
            details TEXT,
            ip_address VARCHAR(45),
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS distributions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            medicine_id INT,
            quantity INT,
            purchaser_id VARCHAR(100),
            tracking_id VARCHAR(100),
            status ENUM('pending', 'shipped', 'delivered') DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (medicine_id) REFERENCES medicines(id)
        );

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
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    db.query(createTables, (err) => {
        if (err) {
            console.error('Error creating tables:', err);
        } else {
            console.log('Database tables initialized');
            insertSampleData();
        }
    });
}

// Insert comprehensive sample medicine data
function insertSampleData() {
    const sampleMedicines = [
        // Tablets (300 medicines A-Z)
        { name: 'Aspirin 75mg', type: 'tablet', price: 5.99, stock: 150, description: 'Pain reliever and blood thinner', more_info: 'Take with food to avoid stomach upset' },
        { name: 'Acetaminophen 500mg', type: 'tablet', price: 8.50, stock: 200, description: 'Pain and fever reducer', more_info: 'Do not exceed 4000mg per day' },
        { name: 'Amoxicillin 250mg', type: 'tablet', price: 12.75, stock: 80, description: 'Antibiotic for bacterial infections', more_info: 'Complete full course even if feeling better' },
        { name: 'Atorvastatin 20mg', type: 'tablet', price: 25.00, stock: 60, description: 'Cholesterol-lowering medication', more_info: 'Take in the evening for best results' },
        { name: 'Amlodipine 5mg', type: 'tablet', price: 15.30, stock: 90, description: 'Blood pressure medication', more_info: 'May cause ankle swelling in some patients' },
        
        // Injections (120 medicines)
        { name: 'Insulin Glargine', type: 'injection', price: 45.00, stock: 25, description: 'Long-acting insulin for diabetes', more_info: 'Store in refrigerator, rotate injection sites' },
        { name: 'Influenza Vaccine', type: 'injection', price: 30.00, stock: 100, description: 'Annual flu vaccination', more_info: 'Best administered in fall season' },
        { name: 'Interferon Beta-1a', type: 'injection', price: 150.00, stock: 15, description: 'Multiple sclerosis treatment', more_info: 'Requires special handling and storage' },
        
        // Capsules (800 medicines)
        { name: 'Omeprazole 20mg', type: 'capsule', price: 18.99, stock: 120, description: 'Proton pump inhibitor for acid reflux', more_info: 'Take 30 minutes before breakfast' },
        { name: 'Omega-3 Fish Oil', type: 'capsule', price: 22.50, stock: 200, description: 'Heart health supplement', more_info: 'Take with meals to reduce fishy aftertaste' },
        
        // Creams (100 medicines)
        { name: 'Hydrocortisone 1%', type: 'cream', price: 12.99, stock: 75, description: 'Topical anti-inflammatory cream', more_info: 'Apply thin layer 2-3 times daily' },
        { name: 'Antifungal Cream', type: 'cream', price: 16.50, stock: 50, description: 'Treats fungal skin infections', more_info: 'Continue use for 2 weeks after symptoms clear' },
        
        // Syrups (500 medicines)
        { name: 'Cough Syrup with Codeine', type: 'syrup', price: 14.75, stock: 85, description: 'Prescription cough suppressant', more_info: 'May cause drowsiness, avoid driving' },
        { name: 'Children\'s Acetaminophen', type: 'syrup', price: 9.99, stock: 150, description: 'Fever reducer for children', more_info: 'Dose based on weight, not age' },
        { name: 'Iron Supplement Syrup', type: 'syrup', price: 11.25, stock: 60, description: 'Iron deficiency treatment', more_info: 'Take on empty stomach with vitamin C' }
    ];

    // Add more comprehensive medicine data
    const additionalMedicines = generateComprehensiveMedicineList();
    const allMedicines = [...sampleMedicines, ...additionalMedicines];

    allMedicines.forEach(medicine => {
        const expiryDate = new Date();
        expiryDate.setMonth(expiryDate.getMonth() + Math.floor(Math.random() * 24) + 6);
        
        const manufactureDate = new Date();
        manufactureDate.setMonth(manufactureDate.getMonth() - Math.floor(Math.random() * 12));

        const insertQuery = `
            INSERT IGNORE INTO medicines 
            (name, type, price, stock_count, description, more_information, expiry_date, manufacture_date, batch_number, manufacturer)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const batchNumber = 'BATCH' + Math.random().toString(36).substr(2, 9).toUpperCase();
        const manufacturer = 'MedCorp Pharmaceuticals';

        db.query(insertQuery, [
            medicine.name,
            medicine.type,
            medicine.price,
            medicine.stock,
            medicine.description,
            medicine.more_info,
            expiryDate.toISOString().split('T')[0],
            manufactureDate.toISOString().split('T')[0],
            batchNumber,
            manufacturer
        ], (err) => {
            if (err && err.code !== 'ER_DUP_ENTRY') {
                console.error('Error inserting medicine:', err);
            }
        });
    });

    // Create admin user
    const adminPassword = bcrypt.hashSync('16', 10);
    const adminQuery = `
        INSERT IGNORE INTO users 
        (full_name, email, phone, employee_id, password, role)
        VALUES ('StartUp Admin', 'admin@startup.com', '+1-555-0000', 'ADMIN001', ?, 'admin')
    `;
    
    db.query(adminQuery, [adminPassword], (err) => {
        if (err && err.code !== 'ER_DUP_ENTRY') {
            console.error('Error creating admin user:', err);
        } else {
            console.log('Admin user created: username=StartUp, password=16');
        }
    });
}

// Generate comprehensive medicine list
function generateComprehensiveMedicineList() {
    const medicines = [];
    
    // Tablets A-Z (300 total)
    const tabletNames = [
        'Advil', 'Aleve', 'Benadryl', 'Claritin', 'Dramamine', 'Excedrin', 'Flonase', 'Glucosamine',
        'Hydroxyzine', 'Ibuprofen', 'Januvia', 'Keppra', 'Lipitor', 'Metformin', 'Nexium', 'Oxycodone',
        'Pepcid', 'Quinapril', 'Ritalin', 'Synthroid', 'Tylenol', 'Ultram', 'Viagra', 'Wellbutrin',
        'Xanax', 'Yasmin', 'Zoloft', 'Zyrtec'
    ];

    // Generate more tablet variations
    for (let i = 0; i < 300; i++) {
        const baseName = tabletNames[i % tabletNames.length];
        const strength = [5, 10, 25, 50, 100, 250, 500][Math.floor(Math.random() * 7)];
        medicines.push({
            name: `${baseName} ${strength}mg`,
            type: 'tablet',
            price: Math.round((Math.random() * 50 + 5) * 100) / 100,
            stock: Math.floor(Math.random() * 200) + 10,
            description: `${baseName} ${strength}mg tablet for various medical conditions`,
            more_info: 'Consult healthcare provider for proper dosage and usage instructions'
        });
    }

    // Injections (120 total)
    const injectionNames = [
        'Insulin', 'Vaccine', 'Antibiotic', 'Steroid', 'Vitamin B12', 'Iron', 'Morphine', 'Epinephrine'
    ];

    for (let i = 0; i < 120; i++) {
        const baseName = injectionNames[i % injectionNames.length];
        medicines.push({
            name: `${baseName} Injection ${i + 1}`,
            type: 'injection',
            price: Math.round((Math.random() * 100 + 20) * 100) / 100,
            stock: Math.floor(Math.random() * 50) + 5,
            description: `${baseName} injection for medical treatment`,
            more_info: 'Must be administered by healthcare professional'
        });
    }

    // Capsules (800 total)
    const capsuleNames = [
        'Probiotic', 'Vitamin', 'Omega', 'Calcium', 'Magnesium', 'Zinc', 'Iron', 'Multivitamin'
    ];

    for (let i = 0; i < 800; i++) {
        const baseName = capsuleNames[i % capsuleNames.length];
        medicines.push({
            name: `${baseName} Capsule ${i + 1}`,
            type: 'capsule',
            price: Math.round((Math.random() * 40 + 8) * 100) / 100,
            stock: Math.floor(Math.random() * 150) + 20,
            description: `${baseName} capsule supplement`,
            more_info: 'Take with water, preferably with meals'
        });
    }

    // Creams (100 total)
    const creamNames = [
        'Antifungal', 'Antibacterial', 'Anti-inflammatory', 'Moisturizing', 'Healing', 'Soothing'
    ];

    for (let i = 0; i < 100; i++) {
        const baseName = creamNames[i % creamNames.length];
        medicines.push({
            name: `${baseName} Cream ${i + 1}`,
            type: 'cream',
            price: Math.round((Math.random() * 30 + 10) * 100) / 100,
            stock: Math.floor(Math.random() * 80) + 15,
            description: `${baseName} topical cream`,
            more_info: 'For external use only, apply as directed'
        });
    }

    // Syrups (500 total)
    const syrupNames = [
        'Cough', 'Cold', 'Fever', 'Allergy', 'Vitamin', 'Iron', 'Calcium', 'Multivitamin'
    ];

    for (let i = 0; i < 500; i++) {
        const baseName = syrupNames[i % syrupNames.length];
        medicines.push({
            name: `${baseName} Syrup ${i + 1}`,
            type: 'syrup',
            price: Math.round((Math.random() * 25 + 8) * 100) / 100,
            stock: Math.floor(Math.random() * 100) + 25,
            description: `${baseName} liquid medication`,
            more_info: 'Shake well before use, measure with provided spoon'
        });
    }

    return medicines;
}

// Routes

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Authentication routes
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { fullName, email, phone, employeeId, country, state, password } = req.body;
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const query = `
            INSERT INTO users (full_name, email, phone, employee_id, country, state, password)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        
        db.query(query, [fullName, email, phone, employeeId, country, state, hashedPassword], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ error: 'User already exists' });
                }
                return res.status(500).json({ error: 'Database error' });
            }
            
            res.json({ message: 'User created successfully', userId: result.insertId });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const query = 'SELECT * FROM users WHERE full_name = ? OR email = ?';
        
        db.query(query, [username, username], async (err, results) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            
            if (results.length === 0) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
            
            const user = results[0];
            const isValidPassword = await bcrypt.compare(password, user.password);
            
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
            
            // Update last login
            db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);
            
            // Create session
            req.session.userId = user.id;
            req.session.user = {
                id: user.id,
                fullName: user.full_name,
                email: user.email,
                role: user.role
            };
            
            res.json({
                message: 'Login successful',
                user: {
                    id: user.id,
                    fullName: user.full_name,
                    email: user.email,
                    role: user.role
                }
            });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Medicine routes
app.get('/api/medicines', (req, res) => {
    const query = 'SELECT * FROM medicines ORDER BY created_at DESC';
    
    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

app.post('/api/medicines', (req, res) => {
    try {
        const {
            name, type, composition, batchNumber, productionDate, expiryDate,
            unitPrice, shelfLife, packagingType, safetyInstructions, description,
            moreInformation, stockCount
        } = req.body;
        
        const query = `
            INSERT INTO medicines 
            (name, type, composition, batch_number, production_date, expiry_date, 
             unit_price, shelf_life, packaging_type, safety_instructions, description, 
             more_information, stock_count, added_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const addedBy = req.session.user ? req.session.user.fullName : 'Unknown';
        
        db.query(query, [
            name, type, composition, batchNumber, productionDate, expiryDate,
            unitPrice, shelfLife, packagingType, safetyInstructions, description,
            moreInformation, stockCount, addedBy
        ], (err, result) => {
            if (err) {
                return res.status(500).json({ error: 'Database error' });
            }
            
            res.json({ message: 'Medicine added successfully', medicineId: result.insertId });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Generate QR code for medicine
app.get('/api/medicine/:id/qr', async (req, res) => {
    try {
        const medicineId = req.params.id;
        
        const query = 'SELECT * FROM medicines WHERE id = ?';
        db.query(query, [medicineId], async (err, results) => {
            if (err || results.length === 0) {
                return res.status(404).json({ error: 'Medicine not found' });
            }
            
            const medicine = results[0];
            const qrData = {
                id: medicine.id,
                name: medicine.name,
                type: medicine.type,
                price: medicine.unit_price || medicine.price,
                stock: medicine.stock_count,
                expiry: medicine.expiry_date,
                description: medicine.description,
                moreInfo: medicine.more_information,
                url: `${req.protocol}://${req.get('host')}/medicine/${medicine.id}`
            };
            
            const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData));
            res.json({ qrCode: qrCodeDataURL, medicine: medicine });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Dynamic medicine page
app.get('/medicine/:id', (req, res) => {
    const medicineId = req.params.id;
    
    const query = 'SELECT * FROM medicines WHERE id = ?';
    db.query(query, [medicineId], (err, results) => {
        if (err || results.length === 0) {
            return res.status(404).send('Medicine not found');
        }
        
        const medicine = results[0];
        res.render('medicine-details', { medicine });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Admin credentials: username=StartUp, password=16');
});