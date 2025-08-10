// Intelligence Panel JavaScript
class IntelligencePanel {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('intelligenceUsers') || '[]');
        this.healthRecords = JSON.parse(localStorage.getItem('healthRecords') || '[]');
        this.emergencyContacts = JSON.parse(localStorage.getItem('emergencyContacts') || '[]');
        this.deliveries = JSON.parse(localStorage.getItem('activeDeliveries') || '[]');
        this.aiInteractions = JSON.parse(localStorage.getItem('aiInteractions') || '[]');
        this.currentUser = null;
        this.sosCountdown = null;
        
        this.initializeAuth();
        this.initializeEventListeners();
        this.initializeEmergencyContacts();
        this.initializeHealthTips();
        this.initializeSampleDeliveries();
    }
    
    initializeAuth() {
        const savedUser = localStorage.getItem('currentIntelligenceUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showDashboard();
        } else {
            this.showAuthContainer();
        }
    }
    
    initializeEventListeners() {
        // Auth forms
        document.getElementById('intelligenceLoginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('intelligenceSignupForm').addEventListener('submit', (e) => this.handleSignup(e));
        
        // Health records form
        document.getElementById('uploadRecordForm').addEventListener('submit', (e) => this.handleRecordUpload(e));
        
        // Chat input
        document.getElementById('chatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
        
        // Auto-logout after 15 minutes of inactivity
        this.initializeAutoLogout();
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
    
    initializeEmergencyContacts() {
        if (this.emergencyContacts.length === 0) {
            this.emergencyContacts = [
                {
                    id: 1,
                    name: 'City General Hospital',
                    type: 'hospital',
                    phone: '911',
                    address: '123 Medical Center Dr, Healthcare City'
                },
                {
                    id: 2,
                    name: 'Emergency Pharmacy',
                    type: 'pharmacy',
                    phone: '+1-555-MEDS',
                    address: '456 Pharmacy Ave, Medicine Town'
                },
                {
                    id: 3,
                    name: 'Rapid Ambulance Service',
                    type: 'ambulance',
                    phone: '911',
                    address: 'Emergency Services Headquarters'
                }
            ];
            this.saveEmergencyContacts();
        }
    }
    
    initializeHealthTips() {
        const tips = [
            {
                title: 'Stay Hydrated',
                content: 'Drink at least 8 glasses of water daily to maintain proper body function.'
            },
            {
                title: 'Regular Exercise',
                content: 'Aim for 30 minutes of moderate exercise at least 5 days a week.'
            },
            {
                title: 'Balanced Diet',
                content: 'Include fruits, vegetables, whole grains, and lean proteins in your meals.'
            },
            {
                title: 'Quality Sleep',
                content: 'Get 7-9 hours of quality sleep each night for optimal health.'
            },
            {
                title: 'Stress Management',
                content: 'Practice relaxation techniques like meditation or deep breathing.'
            }
        ];
        
        const tipsContainer = document.getElementById('healthTips');
        if (tipsContainer) {
            tipsContainer.innerHTML = '';
            tips.forEach(tip => {
                const tipElement = document.createElement('div');
                tipElement.className = 'tip-item';
                tipElement.innerHTML = `
                    <div class="tip-title">${tip.title}</div>
                    <div class="tip-content">${tip.content}</div>
                `;
                tipsContainer.appendChild(tipElement);
            });
        }
    }
    
    initializeSampleDeliveries() {
        if (this.deliveries.length === 0) {
            this.deliveries = [
                {
                    id: 'DEL001',
                    medicine: 'Paracetamol 500mg',
                    status: 'In Transit',
                    eta: '15 minutes',
                    location: 'Main Street Pharmacy'
                },
                {
                    id: 'DEL002',
                    medicine: 'Insulin Injection',
                    status: 'Preparing',
                    eta: '30 minutes',
                    location: 'City Medical Center'
                }
            ];
            this.saveDeliveries();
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
        
        // Check for admin credentials
        if (username === 'StartUp' && password === '16') {
            this.currentUser = {
                id: 'ADMIN',
                fullName: 'StartUp Admin',
                email: 'admin@startup.com',
                role: 'admin'
            };
            localStorage.setItem('currentIntelligenceUser', JSON.stringify(this.currentUser));
            this.showDashboard();
            this.showAlert('success', 'Admin login successful!');
            return;
        }
        
        // Check if user exists
        const user = this.users.find(u => u.fullName === username && u.password === password);
        
        if (user) {
            this.currentUser = user;
            this.currentUser.lastLogin = new Date().toISOString();
            localStorage.setItem('currentIntelligenceUser', JSON.stringify(this.currentUser));
            this.saveUsers();
            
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
            emergencyContact: formData.get('emergencyContact'),
            bloodGroup: formData.get('bloodGroup'),
            medicalConditions: formData.get('medicalConditions'),
            password: formData.get('password'),
            role: 'user',
            createdAt: new Date().toISOString(),
            lastLogin: null
        };
        
        // Check if user already exists
        if (this.users.some(u => u.email === userData.email)) {
            this.showAlert('error', 'User with this email already exists');
            return;
        }
        
        this.users.push(userData);
        this.saveUsers();
        
        this.showAlert('success', 'Account created successfully! Please login.');
        this.showLogin();
    }
    
    handleRecordUpload(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const record = {
            id: 'REC' + Date.now(),
            type: formData.get('recordType'),
            name: formData.get('recordName'),
            fileName: formData.get('recordFile').name || 'No file selected',
            uploadDate: new Date().toISOString(),
            userId: this.currentUser.id
        };
        
        this.healthRecords.push(record);
        this.saveHealthRecords();
        
        this.showAlert('success', 'Health record uploaded successfully!');
        this.loadHealthRecords();
        
        // Reset form
        e.target.reset();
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
                break;
            case 'emergency':
                this.loadEmergencyContacts();
                break;
            case 'health-records':
                this.loadHealthRecords();
                break;
            case 'tracking':
                this.loadActiveDeliveries();
                break;
        }
    }
    
    loadDashboardData() {
        this.updateDashboardStats();
    }
    
    updateDashboardStats() {
        document.getElementById('emergencyCount').textContent = this.emergencyContacts.length;
        document.getElementById('recordsCount').textContent = this.healthRecords.filter(r => r.userId === this.currentUser.id).length;
        document.getElementById('trackingCount').textContent = this.deliveries.length;
        document.getElementById('aiInteractions').textContent = this.aiInteractions.length;
    }
    
    loadEmergencyContacts() {
        const contactsList = document.getElementById('emergencyContactsList');
        if (!contactsList) return;
        
        contactsList.innerHTML = '';
        
        this.emergencyContacts.forEach(contact => {
            const contactElement = document.createElement('div');
            contactElement.className = 'contact-item';
            
            let iconClass = 'fas fa-hospital';
            if (contact.type === 'pharmacy') iconClass = 'fas fa-pills';
            if (contact.type === 'ambulance') iconClass = 'fas fa-ambulance';
            
            contactElement.innerHTML = `
                <div class="contact-icon">
                    <i class="${iconClass}"></i>
                </div>
                <div class="contact-info">
                    <h4>${contact.name}</h4>
                    <p>Phone: ${contact.phone}</p>
                    <p>Address: ${contact.address}</p>
                </div>
            `;
            contactsList.appendChild(contactElement);
        });
    }
    
    loadHealthRecords() {
        const recordsList = document.getElementById('healthRecordsList');
        if (!recordsList) return;
        
        recordsList.innerHTML = '';
        
        const userRecords = this.healthRecords.filter(r => r.userId === this.currentUser.id);
        
        if (userRecords.length === 0) {
            recordsList.innerHTML = '<p>No health records uploaded yet.</p>';
            return;
        }
        
        userRecords.forEach(record => {
            const recordElement = document.createElement('div');
            recordElement.className = 'record-item';
            recordElement.innerHTML = `
                <div class="record-header">
                    <span class="record-type">${record.type}</span>
                </div>
                <div class="record-name">${record.name}</div>
                <div class="record-date">Uploaded: ${new Date(record.uploadDate).toLocaleDateString()}</div>
            `;
            recordsList.appendChild(recordElement);
        });
    }
    
    loadActiveDeliveries() {
        const deliveriesList = document.getElementById('activeDeliveries');
        if (!deliveriesList) return;
        
        deliveriesList.innerHTML = '';
        
        if (this.deliveries.length === 0) {
            deliveriesList.innerHTML = '<p>No active deliveries at the moment.</p>';
            return;
        }
        
        this.deliveries.forEach(delivery => {
            const deliveryElement = document.createElement('div');
            deliveryElement.className = 'delivery-item';
            deliveryElement.innerHTML = `
                <div class="delivery-header">
                    <span class="delivery-id">${delivery.id}</span>
                    <span class="delivery-status">${delivery.status}</span>
                </div>
                <div class="delivery-info">
                    Medicine: ${delivery.medicine}<br>
                    Location: ${delivery.location}<br>
                    ETA: ${delivery.eta}
                </div>
            `;
            deliveriesList.appendChild(deliveryElement);
        });
    }
    
    triggerSOS() {
        this.showModal('sosModal');
        this.startSOSCountdown();
    }
    
    startSOSCountdown() {
        let countdown = 10;
        const timer = document.getElementById('countdownTimer');
        
        this.sosCountdown = setInterval(() => {
            countdown--;
            timer.textContent = countdown;
            
            if (countdown <= 0) {
                this.confirmSOS();
            }
        }, 1000);
    }
    
    cancelSOS() {
        if (this.sosCountdown) {
            clearInterval(this.sosCountdown);
            this.sosCountdown = null;
        }
        this.closeSosModal();
    }
    
    confirmSOS() {
        if (this.sosCountdown) {
            clearInterval(this.sosCountdown);
            this.sosCountdown = null;
        }
        
        // Get current location and send SOS
        this.getCurrentLocation().then(location => {
            this.sendSOSAlert(location);
        }).catch(() => {
            this.sendSOSAlert(null);
        });
        
        this.closeSosModal();
    }
    
    sendSOSAlert(location) {
        const sosData = {
            userId: this.currentUser.id,
            userName: this.currentUser.fullName,
            phone: this.currentUser.phoneNumber,
            bloodGroup: this.currentUser.bloodGroup,
            medicalConditions: this.currentUser.medicalConditions,
            emergencyContact: this.currentUser.emergencyContact,
            location: location,
            timestamp: new Date().toISOString()
        };
        
        // Simulate sending SOS to emergency services
        console.log('SOS Alert Sent:', sosData);
        
        this.showAlert('success', 'Emergency SOS sent successfully! Emergency services have been notified.');
        
        // Add to tracking
        const sosDelivery = {
            id: 'SOS' + Date.now(),
            medicine: 'Emergency Response',
            status: 'Dispatched',
            eta: '5-10 minutes',
            location: 'Emergency Services'
        };
        
        this.deliveries.unshift(sosDelivery);
        this.saveDeliveries();
    }
    
    getCurrentLocation() {
        return new Promise((resolve, reject) => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const location = {
                            latitude: position.coords.latitude,
                            longitude: position.coords.longitude,
                            accuracy: position.coords.accuracy
                        };
                        
                        // Display location
                        const locationDisplay = document.getElementById('locationDisplay');
                        if (locationDisplay) {
                            locationDisplay.innerHTML = `
                                <strong>Current Location:</strong><br>
                                Latitude: ${location.latitude.toFixed(6)}<br>
                                Longitude: ${location.longitude.toFixed(6)}<br>
                                Accuracy: ${location.accuracy}m
                            `;
                        }
                        
                        resolve(location);
                    },
                    (error) => {
                        const locationDisplay = document.getElementById('locationDisplay');
                        if (locationDisplay) {
                            locationDisplay.innerHTML = `
                                <strong>Location Error:</strong><br>
                                ${error.message}
                            `;
                        }
                        reject(error);
                    }
                );
            } else {
                reject(new Error('Geolocation is not supported by this browser.'));
            }
        });
    }
    
    sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (!message) return;
        
        // Add user message
        this.addChatMessage(message, 'user');
        
        // Clear input
        input.value = '';
        
        // Simulate AI response
        setTimeout(() => {
            const response = this.generateAIResponse(message);
            this.addChatMessage(response, 'ai');
        }, 1000);
        
        // Save interaction
        this.aiInteractions.push({
            id: Date.now(),
            message: message,
            response: this.generateAIResponse(message),
            timestamp: new Date().toISOString(),
            userId: this.currentUser.id
        });
        this.saveAIInteractions();
    }
    
    addChatMessage(message, sender) {
        const chatMessages = document.getElementById('chatMessages');
        const messageElement = document.createElement('div');
        messageElement.className = `${sender}-message`;
        
        const avatarIcon = sender === 'ai' ? 'fas fa-robot' : 'fas fa-user';
        
        messageElement.innerHTML = `
            <div class="message-avatar">
                <i class="${avatarIcon}"></i>
            </div>
            <div class="message-content">
                <p>${message}</p>
            </div>
        `;
        
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    generateAIResponse(message) {
        const responses = {
            'hello': 'Hello! How can I assist you with your health today?',
            'headache': 'For headaches, try resting in a quiet, dark room and staying hydrated. If symptoms persist, consult a healthcare provider.',
            'fever': 'For fever, rest and drink plenty of fluids. Consider over-the-counter fever reducers if needed. Seek medical attention if fever is high or persistent.',
            'medicine': 'I can help you find information about medications. What specific medicine are you asking about?',
            'emergency': 'If this is a medical emergency, please call 911 immediately or use the Emergency SOS button.',
            'default': 'I understand you\'re asking about health-related concerns. For specific medical advice, please consult with a healthcare professional. I can provide general health information and guidance.'
        };
        
        const lowerMessage = message.toLowerCase();
        
        for (const [key, response] of Object.entries(responses)) {
            if (lowerMessage.includes(key)) {
                return response;
            }
        }
        
        return responses.default;
    }
    
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.add('show');
    }
    
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('show');
    }
    
    closeSosModal() {
        this.closeModal('sosModal');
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
    
    saveUsers() {
        localStorage.setItem('intelligenceUsers', JSON.stringify(this.users));
    }
    
    saveHealthRecords() {
        localStorage.setItem('healthRecords', JSON.stringify(this.healthRecords));
    }
    
    saveEmergencyContacts() {
        localStorage.setItem('emergencyContacts', JSON.stringify(this.emergencyContacts));
    }
    
    saveDeliveries() {
        localStorage.setItem('activeDeliveries', JSON.stringify(this.deliveries));
    }
    
    saveAIInteractions() {
        localStorage.setItem('aiInteractions', JSON.stringify(this.aiInteractions));
    }
    
    logout() {
        localStorage.removeItem('currentIntelligenceUser');
        this.currentUser = null;
        this.showAuthContainer();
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
    if (window.intelligencePanel) {
        window.intelligencePanel.showSection(sectionId);
    }
};

// Emergency functions
window.triggerSOS = function() {
    if (window.intelligencePanel) {
        window.intelligencePanel.triggerSOS();
    }
};

window.cancelSOS = function() {
    if (window.intelligencePanel) {
        window.intelligencePanel.cancelSOS();
    }
};

window.confirmSOS = function() {
    if (window.intelligencePanel) {
        window.intelligencePanel.confirmSOS();
    }
};

window.closeSosModal = function() {
    if (window.intelligencePanel) {
        window.intelligencePanel.closeSosModal();
    }
};

window.getCurrentLocation = function() {
    if (window.intelligencePanel) {
        window.intelligencePanel.getCurrentLocation();
    }
};

// Chat functions
window.sendMessage = function() {
    if (window.intelligencePanel) {
        window.intelligencePanel.sendMessage();
    }
};

// Navigation functions
window.goBack = function() {
    window.close();
    if (window.history.length > 1) {
        window.history.back();
    } else {
        window.location.href = 'index.html';
    }
};

window.logout = function() {
    if (confirm('Are you sure you want to logout?')) {
        if (window.intelligencePanel) {
            window.intelligencePanel.logout();
        }
    }
};

// Initialize panel when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.intelligencePanel = new IntelligencePanel();
});