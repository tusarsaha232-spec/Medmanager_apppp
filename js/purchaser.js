// Purchaser Dashboard JavaScript
class PurchaserDashboard {
    constructor() {
        this.medicines = JSON.parse(localStorage.getItem('purchaserMedicines') || '[]');
        this.users = JSON.parse(localStorage.getItem('purchaserUsers') || '[]');
        this.auditLog = JSON.parse(localStorage.getItem('purchaserAudit') || '[]');
        this.currentUser = null;
        this.isAdminLoggedIn = false;
        
        this.initializeAuth();
        this.initializeEventListeners();
        this.initializeSampleData();
    }
    
    initializeAuth() {
        const savedUser = localStorage.getItem('currentPurchaserUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showDashboard();
        } else {
            this.showAuthContainer();
        }
    }
    
    initializeEventListeners() {
        // Auth forms
        document.getElementById('purchaserLoginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('purchaserSignupForm').addEventListener('submit', (e) => this.handleSignup(e));
        
        // Medicine management
        document.getElementById('listMedicineForm').addEventListener('submit', (e) => this.handleListMedicine(e));
        
        // Admin access
        document.getElementById('adminLoginForm').addEventListener('submit', (e) => this.handleAdminLogin(e));
        
        // Search and filter
        this.initializeSearchAndFilter();
        
        // Auto-logout after 15 minutes of inactivity
        this.initializeAutoLogout();
    }
    
    initializeSearchAndFilter() {
        const searchInput = document.getElementById('medicineSearch');
        const typeFilter = document.getElementById('medicineTypeFilter');
        
        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterMedicines());
        }
        
        if (typeFilter) {
            typeFilter.addEventListener('change', () => this.filterMedicines());
        }
    }
    
    initializeAutoLogout() {
        let inactivityTimer;
        const resetTimer = () => {
            clearTimeout(inactivityTimer);
            inactivityTimer = setTimeout(() => {
                this.showAlert('warning', 'Session expired due to inactivity');
                this.logout();
            }, 15 * 60 * 1000); // 15 minutes
        };
        
        // Reset timer on user activity
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, resetTimer, true);
        });
        
        resetTimer();
    }
    
    initializeSampleData() {
        // Initialize with sample medicines if empty
        if (this.medicines.length === 0) {
            this.medicines = [
                {
                    id: 'MED001',
                    name: 'Paracetamol 500mg',
                    type: 'tablet',
                    price: 12.50,
                    stockCount: 150,
                    expiryDate: '2025-06-15',
                    manufactureDate: '2024-01-15',
                    description: 'Pain reliever and fever reducer',
                    addedBy: 'admin',
                    addedAt: new Date().toISOString()
                },
                {
                    id: 'MED002',
                    name: 'Cough Syrup',
                    type: 'syrup',
                    price: 8.75,
                    stockCount: 45,
                    expiryDate: '2025-03-20',
                    manufactureDate: '2024-02-10',
                    description: 'Relief from cough and cold symptoms',
                    addedBy: 'admin',
                    addedAt: new Date().toISOString()
                },
                {
                    id: 'MED003',
                    name: 'Vitamin D3',
                    type: 'capsule',
                    price: 25.00,
                    stockCount: 8,
                    expiryDate: '2025-02-10',
                    manufactureDate: '2024-01-01',
                    description: 'Vitamin D3 supplement',
                    addedBy: 'admin',
                    addedAt: new Date().toISOString()
                }
            ];
            this.saveMedicines();
        }
    }
    
    showAuthContainer() {
        document.getElementById('authContainer').style.display = 'flex';
        document.getElementById('dashboardContainer').style.display = 'none';
    }
    
    showDashboard() {
        document.getElementById('authContainer').style.display = 'none';
        document.getElementById('dashboardContainer').style.display = 'block';
        
        if (this.currentUser) {
            document.getElementById('welcomeUser').textContent = `Welcome, ${this.currentUser.fullName}`;
            this.loadDashboardData();
            this.showSection('dashboard');
        }
    }
    
    handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        
        // Check if user exists
        const user = this.users.find(u => u.fullName === username && u.password === password);
        
        if (user) {
            this.currentUser = user;
            this.currentUser.lastLogin = new Date().toISOString();
            localStorage.setItem('currentPurchaserUser', JSON.stringify(this.currentUser));
            this.saveUsers();
            
            // Add to audit log
            this.addAuditLog('login', `User ${username} logged in`);
            
            this.showDashboard();
            this.showAlert('success', `Welcome back, ${user.fullName}!`);
        } else {
            this.showAlert('error', 'Invalid username or password');
        }
    }
    
    handleSignup(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const userData = {
            id: 'USER' + Date.now(),
            fullName: formData.get('fullName'),
            email: formData.get('email'),
            phoneNumber: formData.get('phoneNumber'),
            employeeId: formData.get('employeeId'),
            country: formData.get('country'),
            state: formData.get('state'),
            password: formData.get('password'), // In production, this should be hashed
            role: 'employee',
            createdAt: new Date().toISOString(),
            lastLogin: null
        };
        
        // Check if user already exists
        if (this.users.some(u => u.email === userData.email || u.employeeId === userData.employeeId)) {
            this.showAlert('error', 'User with this email or employee ID already exists');
            return;
        }
        
        this.users.push(userData);
        this.saveUsers();
        
        // Add to audit log
        this.addAuditLog('signup', `New user ${userData.fullName} registered`);
        
        this.showAlert('success', 'Account created successfully! Please login.');
        this.showLogin();
    }
    
    handleListMedicine(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const medicine = {
            id: 'MED' + Date.now(),
            name: formData.get('medicineName'),
            type: formData.get('medicineType'),
            expiryDate: formData.get('expiryDate'),
            manufactureDate: formData.get('manufactureDate'),
            price: parseFloat(formData.get('price')),
            stockCount: parseInt(formData.get('stockCount')),
            description: formData.get('description'),
            addedBy: this.currentUser.fullName,
            addedAt: new Date().toISOString()
        };
        
        this.medicines.push(medicine);
        this.saveMedicines();
        
        // Add to audit log
        this.addAuditLog('medicine-add', `Added medicine: ${medicine.name}`);
        
        // Show success message
        this.showAlert('success', `Medicine "${medicine.name}" listed successfully!`);
        
        // Reset form
        e.target.reset();
        
        // Update dashboard stats
        this.updateDashboardStats();
        
        // Create dynamic medicine page
        this.createMedicinePage(medicine);
    }
    
    createMedicinePage(medicine) {
        // Store medicine page data for dynamic access
        const medicinePages = JSON.parse(localStorage.getItem('medicinePages') || '{}');
        medicinePages[medicine.id] = medicine;
        localStorage.setItem('medicinePages', JSON.stringify(medicinePages));
    }
    
    handleAdminLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('adminUser').value;
        const password = document.getElementById('adminPass').value;
        
        if (username === 'admin' && password === 'admin123') {
            this.isAdminLoggedIn = true;
            document.getElementById('adminLogin').style.display = 'none';
            document.getElementById('adminPanel').style.display = 'block';
            this.loadAdminPanel();
            this.showAlert('success', 'Admin access granted!');
        } else {
            this.showAlert('error', 'Invalid admin credentials!');
        }
    }
    
    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Show selected section
        document.getElementById(sectionId).classList.add('active');
        
        // Update navigation
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.classList.remove('active');
        });
        
        document.querySelector(`[onclick="showSection('${sectionId}')"]`).classList.add('active');
        
        // Load section-specific data
        this.loadSectionData(sectionId);
    }
    
    loadSectionData(sectionId) {
        switch (sectionId) {
            case 'dashboard':
                this.updateDashboardStats();
                this.loadDashboardAlerts();
                break;
            case 'available-medicines':
                this.loadMedicinesTable();
                break;
            case 'expiry-low-stock':
                this.loadExpiryAndLowStock();
                break;
        }
    }
    
    loadDashboardData() {
        this.updateDashboardStats();
        this.loadDashboardAlerts();
    }
    
    updateDashboardStats() {
        const totalMedicines = this.medicines.length;
        const today = new Date();
        const twoWeeksFromNow = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
        
        const expiringMedicines = this.medicines.filter(med => 
            new Date(med.expiryDate) <= twoWeeksFromNow && new Date(med.expiryDate) > today
        ).length;
        
        const lowStockMedicines = this.medicines.filter(med => med.stockCount < 10).length;
        
        document.getElementById('totalMedicinesCount').textContent = totalMedicines;
        document.getElementById('expiringCount').textContent = expiringMedicines;
        document.getElementById('lowStockCount').textContent = lowStockMedicines;
        document.getElementById('todaySales').textContent = Math.floor(Math.random() * 50); // Simulated sales
    }
    
    loadDashboardAlerts() {
        const alertsContainer = document.getElementById('dashboardAlerts');
        if (!alertsContainer) return;
        
        alertsContainer.innerHTML = '';
        
        const today = new Date();
        const twoWeeksFromNow = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
        
        // Check for expiring medicines
        const expiringMedicines = this.medicines.filter(med => 
            new Date(med.expiryDate) <= twoWeeksFromNow && new Date(med.expiryDate) > today
        );
        
        // Check for low stock medicines
        const lowStockMedicines = this.medicines.filter(med => med.stockCount < 10);
        
        if (expiringMedicines.length > 0) {
            const alert = this.createQuickAlert(
                'warning',
                'Medicines Expiring Soon',
                `${expiringMedicines.length} medicines will expire within 14 days`
            );
            alertsContainer.appendChild(alert);
        }
        
        if (lowStockMedicines.length > 0) {
            const alert = this.createQuickAlert(
                'error',
                'Low Stock Alert',
                `${lowStockMedicines.length} medicines have low stock (< 10 units)`
            );
            alertsContainer.appendChild(alert);
        }
        
        if (expiringMedicines.length === 0 && lowStockMedicines.length === 0) {
            const alert = this.createQuickAlert(
                'info',
                'All Good!',
                'No immediate alerts. All medicines are well-stocked and fresh.'
            );
            alertsContainer.appendChild(alert);
        }
    }
    
    createQuickAlert(type, title, message) {
        const alert = document.createElement('div');
        alert.className = `quick-alert-item ${type}`;
        alert.innerHTML = `
            <i class="quick-alert-icon ${type} fas fa-${type === 'warning' ? 'exclamation-triangle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <div class="quick-alert-content">
                <div class="quick-alert-title">${title}</div>
                <div class="quick-alert-message">${message}</div>
            </div>
        `;
        return alert;
    }
    
    loadMedicinesTable() {
        const tableBody = document.getElementById('medicinesTableBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        this.medicines.forEach((medicine, index) => {
            const row = document.createElement('tr');
            const stockClass = medicine.stockCount < 10 ? 'low' : medicine.stockCount < 50 ? 'medium' : 'high';
            const expiryDate = new Date(medicine.expiryDate);
            const today = new Date();
            const twoWeeksFromNow = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
            const expiryClass = expiryDate <= twoWeeksFromNow ? 'expiring' : expiryDate <= new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000) ? 'warning' : '';
            
            row.innerHTML = `
                <td>${index + 1}</td>
                <td><a href="#" onclick="viewMedicine('${medicine.id}')" class="medicine-name">${medicine.name}</a></td>
                <td>${medicine.type}</td>
                <td class="price">$${medicine.price.toFixed(2)}</td>
                <td class="stock-count ${stockClass}">${medicine.stockCount}</td>
                <td class="expiry-date ${expiryClass}">${expiryDate.toLocaleDateString()}</td>
                <td>
                    <div class="stock-actions">
                        <input type="number" class="stock-input" id="stock-${medicine.id}" min="1" value="1">
                        <button class="stock-btn add" onclick="updateStock('${medicine.id}', 'add')">+</button>
                        <button class="stock-btn reduce" onclick="updateStock('${medicine.id}', 'reduce')">-</button>
                    </div>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }
    
    loadExpiryAndLowStock() {
        this.loadExpiringMedicines();
        this.loadLowStockMedicines();
    }
    
    loadExpiringMedicines() {
        const container = document.getElementById('expiringMedicines');
        if (!container) return;
        
        container.innerHTML = '';
        
        const today = new Date();
        const twoWeeksFromNow = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
        
        const expiringMedicines = this.medicines.filter(med => {
            const expiryDate = new Date(med.expiryDate);
            return expiryDate <= twoWeeksFromNow && expiryDate > today;
        });
        
        if (expiringMedicines.length === 0) {
            container.innerHTML = '<p>No medicines expiring within 14 days.</p>';
            return;
        }
        
        expiringMedicines.forEach(medicine => {
            const daysUntilExpiry = Math.ceil((new Date(medicine.expiryDate) - today) / (1000 * 60 * 60 * 24));
            const alert = document.createElement('div');
            alert.className = 'alert-item expiry';
            alert.innerHTML = `
                <div class="alert-item-header">
                    <span class="alert-item-name">${medicine.name}</span>
                    <span class="alert-item-badge expiry">Expires in ${daysUntilExpiry} days</span>
                </div>
                <div class="alert-item-details">
                    <div class="alert-item-detail">Type: <span>${medicine.type}</span></div>
                    <div class="alert-item-detail">Stock: <span>${medicine.stockCount}</span></div>
                    <div class="alert-item-detail">Expiry: <span>${new Date(medicine.expiryDate).toLocaleDateString()}</span></div>
                </div>
            `;
            container.appendChild(alert);
        });
    }
    
    loadLowStockMedicines() {
        const container = document.getElementById('lowStockMedicines');
        if (!container) return;
        
        container.innerHTML = '';
        
        const lowStockMedicines = this.medicines.filter(med => med.stockCount < 10);
        
        if (lowStockMedicines.length === 0) {
            container.innerHTML = '<p>No medicines with low stock.</p>';
            return;
        }
        
        lowStockMedicines.forEach(medicine => {
            const alert = document.createElement('div');
            alert.className = 'alert-item low-stock';
            alert.innerHTML = `
                <div class="alert-item-header">
                    <span class="alert-item-name">${medicine.name}</span>
                    <span class="alert-item-badge low-stock">Low Stock</span>
                </div>
                <div class="alert-item-details">
                    <div class="alert-item-detail">Type: <span>${medicine.type}</span></div>
                    <div class="alert-item-detail">Stock: <span>${medicine.stockCount}</span></div>
                    <div class="alert-item-detail">Price: <span>$${medicine.price.toFixed(2)}</span></div>
                </div>
            `;
            container.appendChild(alert);
        });
    }
    
    loadAdminPanel() {
        this.loadAdminUsers();
        this.loadAuditLogs();
    }
    
    loadAdminUsers() {
        const tableBody = document.getElementById('adminUsersTable');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        this.users.forEach(user => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${user.fullName}</td>
                <td>${user.email}</td>
                <td>${user.phoneNumber}</td>
                <td><span class="user-role ${user.role}">${user.role}</span></td>
                <td>${user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}</td>
                <td>
                    <button class="action-btn edit" onclick="resetPassword('${user.id}')">Reset Pass</button>
                    <button class="action-btn delete" onclick="deactivateUser('${user.id}')">Deactivate</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }
    
    loadAuditLogs() {
        const container = document.getElementById('auditLogs');
        if (!container) return;
        
        container.innerHTML = '';
        
        this.auditLog.slice(-50).reverse().forEach(log => {
            const entry = document.createElement('div');
            entry.className = `audit-entry ${log.type}`;
            entry.innerHTML = `
                <div class="audit-entry-header">
                    <span class="audit-entry-action">${log.action}</span>
                    <span class="audit-entry-time">${new Date(log.timestamp).toLocaleString()}</span>
                </div>
                <div class="audit-entry-details">
                    User: <span class="audit-entry-user">${log.user}</span> - ${log.details}
                </div>
            `;
            container.appendChild(entry);
        });
    }
    
    showAdminTab(tabId) {
        // Hide all tab contents
        document.querySelectorAll('.admin-tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Show selected tab
        document.getElementById(`admin-${tabId}`).classList.add('active');
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        event.target.classList.add('active');
    }
    
    filterMedicines() {
        const searchTerm = document.getElementById('medicineSearch').value.toLowerCase();
        const typeFilter = document.getElementById('medicineTypeFilter').value;
        
        const rows = document.querySelectorAll('#medicinesTableBody tr');
        
        rows.forEach(row => {
            const name = row.cells[1].textContent.toLowerCase();
            const type = row.cells[2].textContent.toLowerCase();
            
            const matchesSearch = name.includes(searchTerm);
            const matchesType = !typeFilter || type === typeFilter;
            
            row.style.display = matchesSearch && matchesType ? '' : 'none';
        });
    }
    
    sendSMSAlerts() {
        const statusDiv = document.getElementById('smsStatus');
        statusDiv.className = 'sms-status sending';
        statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending SMS alerts...';
        
        // Simulate SMS sending
        setTimeout(() => {
            const today = new Date();
            const twoWeeksFromNow = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);
            
            const expiringCount = this.medicines.filter(med => 
                new Date(med.expiryDate) <= twoWeeksFromNow && new Date(med.expiryDate) > today
            ).length;
            
            const lowStockCount = this.medicines.filter(med => med.stockCount < 10).length;
            
            const totalAlerts = expiringCount + lowStockCount;
            
            statusDiv.className = 'sms-status success';
            statusDiv.innerHTML = `
                <i class="fas fa-check-circle"></i> 
                SMS alerts sent successfully! 
                <br><small>Sent ${totalAlerts} alerts to users and admin</small>
            `;
            
            // Add to audit log
            this.addAuditLog('sms-alert', `SMS alerts sent for ${totalAlerts} items`);
        }, 2000);
    }
    
    addAuditLog(type, details) {
        const log = {
            id: Date.now(),
            type,
            action: this.getActionLabel(type),
            details,
            user: this.currentUser ? this.currentUser.fullName : 'System',
            timestamp: new Date().toISOString()
        };
        
        this.auditLog.push(log);
        this.saveAuditLog();
    }
    
    getActionLabel(type) {
        const labels = {
            'login': 'User Login',
            'signup': 'User Registration',
            'medicine-add': 'Medicine Added',
            'stock-update': 'Stock Updated',
            'sms-alert': 'SMS Alert Sent',
            'admin-access': 'Admin Access'
        };
        return labels[type] || 'System Activity';
    }
    
    showAlert(type, message) {
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(alert);
        
        alert.style.position = 'fixed';
        alert.style.top = '20px';
        alert.style.right = '20px';
        alert.style.zIndex = '10000';
        alert.style.minWidth = '300px';
        alert.style.opacity = '0';
        alert.style.transform = 'translateX(100%)';
        alert.style.transition = 'all 0.3s ease';
        
        setTimeout(() => {
            alert.style.opacity = '1';
            alert.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            alert.style.opacity = '0';
            alert.style.transform = 'translateX(100%)';
            setTimeout(() => alert.remove(), 300);
        }, 5000);
    }
    
    saveMedicines() {
        localStorage.setItem('purchaserMedicines', JSON.stringify(this.medicines));
    }
    
    saveUsers() {
        localStorage.setItem('purchaserUsers', JSON.stringify(this.users));
    }
    
    saveAuditLog() {
        localStorage.setItem('purchaserAudit', JSON.stringify(this.auditLog));
    }
}

// Auth functions
window.showLogin = function() {
    document.getElementById('loginTab').classList.add('active');
    document.getElementById('signupTab').classList.remove('active');
    document.getElementById('loginForm').classList.add('active');
    document.getElementById('signupForm').classList.remove('active');
};

window.showSignup = function() {
    document.getElementById('signupTab').classList.add('active');
    document.getElementById('loginTab').classList.remove('active');
    document.getElementById('signupForm').classList.add('active');
    document.getElementById('loginForm').classList.remove('active');
};

// Dashboard functions
window.showSection = function(sectionId) {
    if (window.purchaserDashboard) {
        window.purchaserDashboard.showSection(sectionId);
    }
};

window.showAdminTab = function(tabId) {
    if (window.purchaserDashboard) {
        window.purchaserDashboard.showAdminTab(tabId);
    }
};

// Medicine functions
window.viewMedicine = function(medicineId) {
    const medicine = window.purchaserDashboard.medicines.find(m => m.id === medicineId);
    if (medicine) {
        window.open(`medicine-details.html?id=${medicineId}`, '_blank');
    }
};

window.updateStock = function(medicineId, action) {
    const medicine = window.purchaserDashboard.medicines.find(m => m.id === medicineId);
    const input = document.getElementById(`stock-${medicineId}`);
    const amount = parseInt(input.value) || 1;
    
    if (medicine) {
        if (action === 'add') {
            medicine.stockCount += amount;
        } else if (action === 'reduce' && medicine.stockCount >= amount) {
            medicine.stockCount -= amount;
        } else if (action === 'reduce') {
            window.purchaserDashboard.showAlert('error', 'Insufficient stock to reduce');
            return;
        }
        
        window.purchaserDashboard.saveMedicines();
        window.purchaserDashboard.loadMedicinesTable();
        window.purchaserDashboard.updateDashboardStats();
        
        // Add to audit log
        window.purchaserDashboard.addAuditLog('stock-update', `${action === 'add' ? 'Added' : 'Reduced'} ${amount} units of ${medicine.name}`);
        
        window.purchaserDashboard.showAlert('success', `Stock ${action === 'add' ? 'added' : 'reduced'} successfully`);
    }
};

// SMS alerts
window.sendSMSAlerts = function() {
    if (window.purchaserDashboard) {
        window.purchaserDashboard.sendSMSAlerts();
    }
};

// Admin functions
window.resetPassword = function(userId) {
    window.purchaserDashboard.showAlert('info', 'Password reset functionality would be implemented here');
};

window.deactivateUser = function(userId) {
    if (confirm('Are you sure you want to deactivate this user?')) {
        window.purchaserDashboard.showAlert('info', 'User deactivation functionality would be implemented here');
    }
};

window.exportData = function() {
    window.purchaserDashboard.showAlert('info', 'Data export functionality would be implemented here');
};

window.clearLogs = function() {
    if (confirm('Are you sure you want to clear all logs?')) {
        window.purchaserDashboard.auditLog = [];
        window.purchaserDashboard.saveAuditLog();
        window.purchaserDashboard.loadAuditLogs();
        window.purchaserDashboard.showAlert('success', 'Logs cleared successfully');
    }
};

window.systemBackup = function() {
    window.purchaserDashboard.showAlert('info', 'System backup functionality would be implemented here');
};

// Logout function
window.logout = function() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentPurchaserUser');
        window.location.reload();
    }
};

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.purchaserDashboard = new PurchaserDashboard();
});