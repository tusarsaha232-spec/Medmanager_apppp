// Manufacturer Dashboard JavaScript
class ManufacturerDashboard {
    constructor() {
        this.medicines = JSON.parse(localStorage.getItem('manufacturerMedicines') || '[]');
        this.distributions = JSON.parse(localStorage.getItem('distributions') || '[]');
        this.orders = JSON.parse(localStorage.getItem('orders') || '[]');
        this.rawMaterials = JSON.parse(localStorage.getItem('rawMaterials') || '[]');
        this.activityLog = JSON.parse(localStorage.getItem('manufacturerActivity') || '[]');
        this.currentUser = JSON.parse(localStorage.getItem('manufacturerUser') || '{"name": "Manufacturer", "id": "MFR001"}');
        
        this.initializeDashboard();
        this.initializeEventListeners();
        this.loadDashboardData();
        this.initializeRawMaterials();
    }
    
    initializeDashboard() {
        // Update welcome message
        document.getElementById('welcomeUser').textContent = `Welcome, ${this.currentUser.name}`;
        
        // Show dashboard section by default
        this.showSection('dashboard');
        
        // Update stats
        this.updateStats();
        
        // Load recent activity
        this.loadRecentActivity();
    }
    
    initializeEventListeners() {
        // Add medicine form
        const addMedicineForm = document.getElementById('addMedicineForm');
        if (addMedicineForm) {
            addMedicineForm.addEventListener('submit', (e) => this.handleAddMedicine(e));
        }
        
        // Distribution form
        const distributeForm = document.getElementById('distributeForm');
        if (distributeForm) {
            distributeForm.addEventListener('submit', (e) => this.handleDistribution(e));
        }
        
        // Admin login form
        const adminLoginForm = document.getElementById('adminLoginForm');
        if (adminLoginForm) {
            adminLoginForm.addEventListener('submit', (e) => this.handleAdminLogin(e));
        }
        
        // Search and filter functionality
        this.initializeSearchAndFilter();
    }
    
    initializeSearchAndFilter() {
        const searchInput = document.getElementById('productionSearch');
        const typeFilter = document.getElementById('typeFilter');
        
        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterProduction());
        }
        
        if (typeFilter) {
            typeFilter.addEventListener('change', () => this.filterProduction());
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
                this.updateStats();
                this.loadRecentActivity();
                break;
            case 'view-production':
                this.loadProductionTable();
                this.populateDistributionDropdown();
                break;
            case 'track-orders':
                this.loadOrdersTable();
                break;
            case 'distribution-logs':
                this.loadDistributionLogs();
                break;
            case 'raw-materials':
                this.loadRawMaterialAlerts();
                break;
        }
    }
    
    handleAddMedicine(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const medicine = {
            id: 'MED' + Date.now(),
            name: formData.get('medicineName'),
            type: formData.get('medicineType'),
            composition: formData.get('composition'),
            batchNumber: formData.get('batchNumber'),
            productionDate: formData.get('productionDate'),
            expiryDate: formData.get('expiryDate'),
            unitPrice: parseFloat(formData.get('unitPrice')),
            shelfLife: formData.get('shelfLife'),
            packagingType: formData.get('packagingType'),
            safetyInstructions: formData.get('safetyInstructions'),
            manufacturer: this.currentUser.name,
            manufacturerId: this.currentUser.id,
            createdAt: new Date().toISOString()
        };
        
        this.medicines.push(medicine);
        this.saveMedicines();
        
        // Add to activity log
        this.addActivity('medicine-add', `Added new medicine: ${medicine.name}`);
        
        // Show success message
        this.showAlert('success', `Medicine "${medicine.name}" added successfully!`);
        
        // Reset form
        e.target.reset();
        
        // Update stats
        this.updateStats();
        
        // Create dynamic medicine page
        this.createMedicinePage(medicine);
    }
    
    createMedicinePage(medicine) {
        // This would create a dynamic page for the medicine
        // For this prototype, we'll store the medicine data for later retrieval
        const medicinePages = JSON.parse(localStorage.getItem('medicinePages') || '{}');
        medicinePages[medicine.id] = medicine;
        localStorage.setItem('medicinePages', JSON.stringify(medicinePages));
    }
    
    handleDistribution(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const distribution = {
            id: 'DIST' + Date.now(),
            medicineId: formData.get('selectMedicine'),
            quantity: parseInt(formData.get('quantity')),
            purchaserId: formData.get('purchaserId'),
            trackingId: formData.get('trackingId') || 'TRK' + Date.now(),
            date: new Date().toISOString(),
            status: 'shipped',
            manufacturer: this.currentUser.name
        };
        
        this.distributions.push(distribution);
        this.saveDistributions();
        
        // Add to activity log
        this.addActivity('distribution', `Distributed ${distribution.quantity} units to ${distribution.purchaserId}`);
        
        // Show success message
        this.showAlert('success', `Medicine distributed successfully! Tracking ID: ${distribution.trackingId}`);
        
        // Reset form
        e.target.reset();
        
        // Update stats
        this.updateStats();
    }
    
    handleAdminLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('adminUsername').value;
        const password = document.getElementById('adminPassword').value;
        
        if (username === 'admin' && password === 'admin123') {
            document.getElementById('adminLogin').style.display = 'none';
            document.getElementById('adminPanel').style.display = 'block';
            this.loadAdminPanel();
            this.showAlert('success', 'Admin access granted!');
        } else {
            this.showAlert('error', 'Invalid admin credentials!');
        }
    }
    
    loadAdminPanel() {
        // Update admin stats
        document.getElementById('totalManufacturers').textContent = '1';
        document.getElementById('adminTotalMedicines').textContent = this.medicines.length;
        document.getElementById('adminTotalDistributions').textContent = this.distributions.length;
        
        // Load activity logs
        this.loadAdminActivityLogs();
    }
    
    loadAdminActivityLogs() {
        const logsContainer = document.getElementById('adminActivityLogs');
        if (!logsContainer) return;
        
        logsContainer.innerHTML = '';
        
        this.activityLog.slice(-20).reverse().forEach(activity => {
            const logEntry = document.createElement('div');
            logEntry.className = `log-entry ${activity.type}`;
            logEntry.innerHTML = `
                <div class="log-header">
                    <span class="log-action">${activity.action}</span>
                    <span class="log-time">${new Date(activity.timestamp).toLocaleString()}</span>
                </div>
                <div class="log-details">
                    User: <span class="log-user">${activity.user}</span> - ${activity.details}
                </div>
            `;
            logsContainer.appendChild(logEntry);
        });
    }
    
    updateStats() {
        document.getElementById('totalMedicines').textContent = this.medicines.length;
        
        const today = new Date().toDateString();
        const todayDistributions = this.distributions.filter(d => 
            new Date(d.date).toDateString() === today
        ).length;
        document.getElementById('totalDistributed').textContent = todayDistributions;
        
        const pendingOrders = this.orders.filter(o => o.status === 'pending').length;
        document.getElementById('pendingOrders').textContent = pendingOrders;
        
        const lowStockMaterials = this.rawMaterials.filter(r => r.currentStock < r.threshold).length;
        document.getElementById('lowStock').textContent = lowStockMaterials;
    }
    
    loadRecentActivity() {
        const activityFeed = document.getElementById('activityFeed');
        if (!activityFeed) return;
        
        activityFeed.innerHTML = '';
        
        this.activityLog.slice(-10).reverse().forEach(activity => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            activityItem.innerHTML = `
                <div class="activity-header">
                    <span class="activity-type">${activity.action}</span>
                    <span class="activity-time">${this.formatTimeAgo(activity.timestamp)}</span>
                </div>
                <div class="activity-details">${activity.details}</div>
            `;
            activityFeed.appendChild(activityItem);
        });
        
        if (this.activityLog.length === 0) {
            activityFeed.innerHTML = '<p>No recent activity</p>';
        }
    }
    
    loadProductionTable() {
        const tableBody = document.getElementById('productionTableBody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        this.medicines.forEach((medicine, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td><a href="#" onclick="viewMedicine('${medicine.id}')" class="medicine-link">${medicine.name}</a></td>
                <td>${medicine.type}</td>
                <td>${medicine.batchNumber}</td>
                <td>${new Date(medicine.productionDate).toLocaleDateString()}</td>
                <td>${new Date(medicine.expiryDate).toLocaleDateString()}</td>
                <td>$${medicine.unitPrice.toFixed(2)}</td>
                <td>
                    <button class="action-btn edit" onclick="editMedicine('${medicine.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn view" onclick="viewMedicine('${medicine.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }
    
    populateDistributionDropdown() {
        const dropdown = document.getElementById('selectMedicine');
        if (!dropdown) return;
        
        dropdown.innerHTML = '<option value="">Choose Medicine</option>';
        
        this.medicines.forEach(medicine => {
            const option = document.createElement('option');
            option.value = medicine.id;
            option.textContent = `${medicine.name} (${medicine.batchNumber})`;
            dropdown.appendChild(option);
        });
    }
    
    loadOrdersTable() {
        // Simulate orders data
        const ordersTableBody = document.getElementById('ordersTableBody');
        if (!ordersTableBody) return;
        
        ordersTableBody.innerHTML = '';
        
        this.orders.forEach(order => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${order.id}</td>
                <td>${order.purchaserId}</td>
                <td>${order.medicineName}</td>
                <td>${order.quantity}</td>
                <td>${new Date(order.orderDate).toLocaleDateString()}</td>
                <td><span class="status ${order.status}">${order.status}</span></td>
                <td>
                    <button class="action-btn edit" onclick="updateOrderStatus('${order.id}')">
                        Update
                    </button>
                </td>
            `;
            ordersTableBody.appendChild(row);
        });
    }
    
    loadDistributionLogs() {
        const logsBody = document.getElementById('distributionLogsBody');
        if (!logsBody) return;
        
        logsBody.innerHTML = '';
        
        this.distributions.forEach(dist => {
            const medicine = this.medicines.find(m => m.id === dist.medicineId);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${new Date(dist.date).toLocaleDateString()}</td>
                <td>${medicine ? medicine.name : 'Unknown'}</td>
                <td>${medicine ? medicine.batchNumber : 'N/A'}</td>
                <td>${dist.quantity}</td>
                <td>${dist.purchaserId}</td>
                <td><span class="tracking-id">${dist.trackingId}</span></td>
                <td><span class="status ${dist.status}">${dist.status}</span></td>
            `;
            logsBody.appendChild(row);
        });
    }
    
    initializeRawMaterials() {
        if (this.rawMaterials.length === 0) {
            this.rawMaterials = [
                { id: 1, name: 'Paracetamol Base', currentStock: 250, threshold: 100, unit: 'kg', status: 'good' },
                { id: 2, name: 'Aspirin Powder', currentStock: 45, threshold: 50, unit: 'kg', status: 'low' },
                { id: 3, name: 'Plastic Vials', currentStock: 800, threshold: 200, unit: 'pieces', status: 'good' },
                { id: 4, name: 'Medicine Bottles', currentStock: 25, threshold: 100, unit: 'pieces', status: 'critical' },
                { id: 5, name: 'Labels', currentStock: 150, threshold: 200, unit: 'sheets', status: 'low' }
            ];
            this.saveRawMaterials();
        }
    }
    
    loadRawMaterialAlerts() {
        const alertsContainer = document.getElementById('rawMaterialAlerts');
        if (!alertsContainer) return;
        
        alertsContainer.innerHTML = '';
        
        this.rawMaterials.forEach(material => {
            if (material.currentStock < material.threshold) {
                const alertLevel = material.currentStock < material.threshold * 0.5 ? 'critical' : 'low';
                const alert = document.createElement('div');
                alert.className = `raw-material-alert ${alertLevel}`;
                alert.innerHTML = `
                    <div class="alert-header">
                        <div class="alert-title">
                            <i class="fas fa-exclamation-triangle"></i>
                            ${material.name}
                        </div>
                        <div class="alert-level ${alertLevel}">${alertLevel}</div>
                    </div>
                    <div class="alert-details">
                        <div class="alert-stat">
                            <div class="alert-stat-value">${material.currentStock}</div>
                            <div class="alert-stat-label">Current Stock</div>
                        </div>
                        <div class="alert-stat">
                            <div class="alert-stat-value">${material.threshold}</div>
                            <div class="alert-stat-label">Threshold</div>
                        </div>
                        <div class="alert-stat">
                            <div class="alert-stat-value">${material.unit}</div>
                            <div class="alert-stat-label">Unit</div>
                        </div>
                    </div>
                `;
                alertsContainer.appendChild(alert);
            }
        });
        
        if (alertsContainer.children.length === 0) {
            alertsContainer.innerHTML = '<p class="no-alerts">No raw material alerts at this time.</p>';
        }
    }
    
    filterProduction() {
        const searchTerm = document.getElementById('productionSearch').value.toLowerCase();
        const typeFilter = document.getElementById('typeFilter').value;
        
        const rows = document.querySelectorAll('#productionTableBody tr');
        
        rows.forEach(row => {
            const name = row.cells[1].textContent.toLowerCase();
            const type = row.cells[2].textContent.toLowerCase();
            
            const matchesSearch = name.includes(searchTerm);
            const matchesType = !typeFilter || type === typeFilter;
            
            row.style.display = matchesSearch && matchesType ? '' : 'none';
        });
    }
    
    addActivity(type, details) {
        const activity = {
            id: Date.now(),
            type,
            action: this.getActionLabel(type),
            details,
            user: this.currentUser.name,
            timestamp: new Date().toISOString()
        };
        
        this.activityLog.push(activity);
        this.saveActivity();
    }
    
    getActionLabel(type) {
        const labels = {
            'medicine-add': 'Medicine Added',
            'medicine-edit': 'Medicine Updated',
            'distribution': 'Distribution Made',
            'order-update': 'Order Updated'
        };
        return labels[type] || 'System Activity';
    }
    
    formatTimeAgo(timestamp) {
        const now = new Date();
        const past = new Date(timestamp);
        const diff = now - past;
        
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    }
    
    showAlert(type, message) {
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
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
        localStorage.setItem('manufacturerMedicines', JSON.stringify(this.medicines));
    }
    
    saveDistributions() {
        localStorage.setItem('distributions', JSON.stringify(this.distributions));
    }
    
    saveActivity() {
        localStorage.setItem('manufacturerActivity', JSON.stringify(this.activityLog));
    }
    
    saveRawMaterials() {
        localStorage.setItem('rawMaterials', JSON.stringify(this.rawMaterials));
    }
    
    loadDashboardData() {
        // Load sample orders for demonstration
        if (this.orders.length === 0) {
            this.orders = [
                {
                    id: 'ORD001',
                    purchaserId: 'PUR001',
                    medicineName: 'Paracetamol 500mg',
                    quantity: 100,
                    orderDate: new Date(Date.now() - 86400000).toISOString(),
                    status: 'pending'
                },
                {
                    id: 'ORD002',
                    purchaserId: 'PUR002',
                    medicineName: 'Aspirin 75mg',
                    quantity: 50,
                    orderDate: new Date(Date.now() - 172800000).toISOString(),
                    status: 'shipped'
                }
            ];
            localStorage.setItem('orders', JSON.stringify(this.orders));
        }
    }
}

// Global functions for button actions
window.showSection = function(sectionId) {
    dashboard.showSection(sectionId);
};

window.viewMedicine = function(medicineId) {
    const medicine = dashboard.medicines.find(m => m.id === medicineId);
    if (medicine) {
        // Create and show medicine details modal or new page
        window.open(`medicine-details.html?id=${medicineId}`, '_blank');
    }
};

window.editMedicine = function(medicineId) {
    const medicine = dashboard.medicines.find(m => m.id === medicineId);
    if (medicine) {
        dashboard.showAlert('info', `Edit functionality for ${medicine.name} would be implemented here.`);
    }
};

window.updateOrderStatus = function(orderId) {
    dashboard.showAlert('info', `Order status update for ${orderId} would be implemented here.`);
};

window.logout = function() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('manufacturerUser');
        window.location.href = 'index.html';
    }
};

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.dashboard = new ManufacturerDashboard();
});