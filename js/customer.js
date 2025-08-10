// Customer Portal JavaScript
class CustomerPortal {
    constructor() {
        this.searchHistory = JSON.parse(localStorage.getItem('customerSearchHistory') || '[]');
        this.availableMedicines = this.loadAvailableMedicines();
        this.shops = this.loadShopsData();
        this.bookings = JSON.parse(localStorage.getItem('customerBookings') || '[]');
        
        this.initializeEventListeners();
        this.initializeAutocomplete();
    }
    
    initializeEventListeners() {
        // Search functionality
        document.getElementById('searchBtn').addEventListener('click', () => this.searchMedicine());
        document.getElementById('medicineSearchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchMedicine();
            }
        });
        
        // Autocomplete and suggestions
        document.getElementById('medicineSearchInput').addEventListener('input', (e) => {
            this.showSuggestions(e.target.value);
        });
        
        // Filter change events
        document.getElementById('locationFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('sortBy').addEventListener('change', () => this.applyFilters());
        document.getElementById('inStockOnly').addEventListener('change', () => this.applyFilters());
        document.getElementById('discountedOnly').addEventListener('change', () => this.applyFilters());
        document.getElementById('openNowOnly').addEventListener('change', () => this.applyFilters());
        
        // Booking form
        document.getElementById('bookingForm').addEventListener('submit', (e) => this.handleBooking(e));
        
        // Close modals when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });
        
        // ESC key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.show').forEach(modal => {
                    this.closeModal(modal.id);
                });
            }
        });
    }
    
    initializeAutocomplete() {
        // Hide suggestions initially
        document.getElementById('searchSuggestions').style.display = 'none';
    }
    
    loadAvailableMedicines() {
        // Load medicines from all sources (manufacturer + purchaser)
        const manufacturerMedicines = JSON.parse(localStorage.getItem('manufacturerMedicines') || '[]');
        const purchaserMedicines = JSON.parse(localStorage.getItem('purchaserMedicines') || '[]');
        
        // Combine and deduplicate medicines
        const allMedicines = [...manufacturerMedicines, ...purchaserMedicines];
        const uniqueMedicines = allMedicines.reduce((unique, med) => {
            const existing = unique.find(u => u.name.toLowerCase() === med.name.toLowerCase());
            if (!existing) {
                unique.push(med);
            }
            return unique;
        }, []);
        
        return uniqueMedicines;
    }
    
    loadShopsData() {
        // Load registered purchasers as shops
        const purchaserUsers = JSON.parse(localStorage.getItem('purchaserUsers') || '[]');
        
        // Generate sample shop data based on users
        const sampleShops = [
            {
                id: 'SHOP001',
                name: 'MediCare Pharmacy',
                address: '123 Health Street, Medical District, NY 10001',
                phone: '+1-555-0123',
                owner: 'John Smith',
                verified: true,
                openHours: '8:00 AM - 10:00 PM',
                distance: '0.5 km',
                rating: 4.8,
                lastUpdated: new Date(Date.now() - 300000).toISOString() // 5 minutes ago
            },
            {
                id: 'SHOP002',
                name: 'Quick Drugs Store',
                address: '456 Wellness Ave, Downtown, NY 10002',
                phone: '+1-555-0456',
                owner: 'Sarah Johnson',
                verified: true,
                openHours: '9:00 AM - 9:00 PM',
                distance: '1.2 km',
                rating: 4.5,
                lastUpdated: new Date(Date.now() - 180000).toISOString() // 3 minutes ago
            },
            {
                id: 'SHOP003',
                name: 'Family Health Mart',
                address: '789 Care Blvd, Suburbs, NY 10003',
                phone: '+1-555-0789',
                owner: 'Michael Brown',
                verified: false,
                openHours: '7:00 AM - 11:00 PM',
                distance: '2.1 km',
                rating: 4.2,
                lastUpdated: new Date(Date.now() - 600000).toISOString() // 10 minutes ago
            }
        ];
        
        return sampleShops;
    }
    
    showSuggestions(query) {
        const suggestionsContainer = document.getElementById('searchSuggestions');
        
        if (query.length < 2) {
            suggestionsContainer.style.display = 'none';
            return;
        }
        
        const filteredMedicines = this.availableMedicines.filter(med =>
            med.name.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 5);
        
        if (filteredMedicines.length === 0) {
            suggestionsContainer.style.display = 'none';
            return;
        }
        
        suggestionsContainer.innerHTML = '';
        filteredMedicines.forEach(medicine => {
            const suggestion = document.createElement('div');
            suggestion.className = 'suggestion-item';
            suggestion.innerHTML = `
                <i class="fas fa-pills"></i>
                <div class="suggestion-info">
                    <div class="suggestion-name">${medicine.name}</div>
                    <div class="suggestion-type">${medicine.type}</div>
                </div>
            `;
            suggestion.addEventListener('click', () => {
                document.getElementById('medicineSearchInput').value = medicine.name;
                suggestionsContainer.style.display = 'none';
                this.searchMedicine();
            });
            suggestionsContainer.appendChild(suggestion);
        });
        
        suggestionsContainer.style.display = 'block';
    }
    
    searchMedicine() {
        const query = document.getElementById('medicineSearchInput').value.trim();
        
        if (!query) {
            this.showAlert('warning', 'Please enter a medicine name to search');
            return;
        }
        
        // Add to search history
        this.addToSearchHistory(query);
        
        // Hide suggestions
        document.getElementById('searchSuggestions').style.display = 'none';
        
        // Find matching medicines
        const matchingMedicines = this.availableMedicines.filter(med =>
            med.name.toLowerCase() === query.toLowerCase()
        );
        
        if (matchingMedicines.length === 0) {
            this.showNoResults(query);
            return;
        }
        
        // Generate shop results for the medicine
        const results = this.generateShopResults(matchingMedicines[0]);
        this.displayResults(results);
        
        // Show map if results found
        if (results.length > 0) {
            document.getElementById('mapSection').style.display = 'block';
        }
    }
    
    generateShopResults(medicine) {
        const results = [];
        
        this.shops.forEach(shop => {
            // Simulate medicine availability with random data
            const hasStock = Math.random() > 0.3; // 70% chance of having stock
            if (!hasStock) return;
            
            const basePrice = medicine.price || (Math.random() * 50 + 10);
            const priceVariation = (Math.random() - 0.5) * 10; // ±$5 variation
            const finalPrice = Math.max(0.1, basePrice + priceVariation);
            
            const stock = Math.floor(Math.random() * 100) + 1;
            const discount = Math.random() > 0.7 ? Math.floor(Math.random() * 20) + 5 : 0; // 30% chance of discount
            
            // Generate expiry date (random between now and 2 years)
            const expiryDate = new Date();
            expiryDate.setDate(expiryDate.getDate() + Math.floor(Math.random() * 730) + 30);
            
            const isExpiringWarning = expiryDate < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
            const isExpiringCritical = expiryDate < new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days
            
            results.push({
                medicine: medicine,
                shop: shop,
                price: finalPrice,
                originalPrice: discount > 0 ? finalPrice / (1 - discount / 100) : finalPrice,
                discount: discount,
                stock: stock,
                expiryDate: expiryDate,
                expiryWarning: isExpiringCritical ? 'critical' : isExpiringWarning ? 'warning' : '',
                lastUpdated: shop.lastUpdated
            });
        });
        
        return results;
    }
    
    displayResults(results) {
        const noResultsDiv = document.getElementById('noResults');
        const resultsContainer = document.getElementById('resultsContainer');
        
        noResultsDiv.style.display = 'none';
        resultsContainer.innerHTML = '';
        
        if (results.length === 0) {
            this.showNoResults();
            return;
        }
        
        // Apply current filters and sorting
        const filteredResults = this.applyFiltersToResults(results);
        
        filteredResults.forEach(result => {
            const card = this.createShopResultCard(result);
            resultsContainer.appendChild(card);
        });
        
        // Add animation
        resultsContainer.querySelectorAll('.shop-result-card').forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
                card.style.transition = 'all 0.3s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }
    
    createShopResultCard(result) {
        const card = document.createElement('div');
        card.className = 'shop-result-card';
        
        const discountHTML = result.discount > 0 ? `
            <div class="detail-row">
                <i class="detail-icon fas fa-percentage"></i>
                <span class="detail-label">Discount:</span>
                <span class="detail-value discount">${result.discount}% OFF</span>
            </div>
        ` : '';
        
        const priceHTML = result.discount > 0 ? `
            <span style="text-decoration: line-through; color: #9ca3af; margin-right: 0.5rem;">$${result.originalPrice.toFixed(2)}</span>
            $${result.price.toFixed(2)}
        ` : `$${result.price.toFixed(2)}`;
        
        card.innerHTML = `
            <div class="shop-header">
                <div class="shop-info">
                    <h3>${result.shop.name}</h3>
                    ${result.shop.verified ? '<span class="verified-badge"><i class="fas fa-check-circle"></i> Verified Shop</span>' : ''}
                </div>
            </div>
            
            <div class="shop-details">
                <div class="detail-row">
                    <i class="detail-icon fas fa-map-marker-alt"></i>
                    <span class="detail-label">Address:</span>
                    <span class="detail-value">${result.shop.address}</span>
                </div>
                
                <div class="detail-row">
                    <i class="detail-icon fas fa-phone"></i>
                    <span class="detail-label">Phone:</span>
                    <span class="detail-value">${result.shop.phone}</span>
                </div>
                
                <div class="detail-row">
                    <i class="detail-icon fas fa-dollar-sign"></i>
                    <span class="detail-label">Price:</span>
                    <span class="detail-value price">${priceHTML}</span>
                </div>
                
                ${discountHTML}
                
                <div class="detail-row">
                    <i class="detail-icon fas fa-boxes"></i>
                    <span class="detail-label">Stock:</span>
                    <span class="detail-value stock ${result.stock < 10 ? 'low' : ''}">${result.stock} units available</span>
                </div>
                
                <div class="detail-row">
                    <i class="detail-icon fas fa-calendar-alt"></i>
                    <span class="detail-label">Expiry:</span>
                    <span class="detail-value expiry ${result.expiryWarning}">${result.expiryDate.toLocaleDateString()}</span>
                </div>
                
                <div class="detail-row">
                    <i class="detail-icon fas fa-route"></i>
                    <span class="detail-label">Distance:</span>
                    <span class="detail-value">${result.shop.distance}</span>
                </div>
            </div>
            
            <div class="shop-actions">
                <button class="book-btn" onclick="openBookingModal('${result.shop.id}', '${result.medicine.name}', ${result.price})">
                    <i class="fas fa-calendar-check"></i> Book Now
                </button>
                <button class="directions-btn" onclick="getDirections('${result.shop.id}')">
                    <i class="fas fa-directions"></i>
                </button>
            </div>
            
            <div class="last-updated">
                Last updated: ${this.formatTimeAgo(result.lastUpdated)}
            </div>
        `;
        
        return card;
    }
    
    applyFilters() {
        // Re-run the search with filters if results are currently displayed
        const resultsContainer = document.getElementById('resultsContainer');
        if (resultsContainer.children.length > 0) {
            const query = document.getElementById('medicineSearchInput').value.trim();
            if (query) {
                this.searchMedicine();
            }
        }
    }
    
    applyFiltersToResults(results) {
        let filteredResults = [...results];
        
        // Apply stock filter
        if (document.getElementById('inStockOnly').checked) {
            filteredResults = filteredResults.filter(result => result.stock > 0);
        }
        
        // Apply discount filter
        if (document.getElementById('discountedOnly').checked) {
            filteredResults = filteredResults.filter(result => result.discount > 0);
        }
        
        // Apply open now filter (simulate all shops being open for demo)
        if (document.getElementById('openNowOnly').checked) {
            // For demo purposes, assume all shops are open
            // In real implementation, this would check actual operating hours
        }
        
        // Apply location filter (distance-based)
        const locationFilter = document.getElementById('locationFilter').value;
        if (locationFilter) {
            const maxDistance = parseFloat(locationFilter.replace('km', ''));
            filteredResults = filteredResults.filter(result => {
                const distance = parseFloat(result.shop.distance.replace(' km', ''));
                return distance <= maxDistance;
            });
        }
        
        // Apply sorting
        const sortBy = document.getElementById('sortBy').value;
        filteredResults.sort((a, b) => {
            switch (sortBy) {
                case 'price-low':
                    return a.price - b.price;
                case 'price-high':
                    return b.price - a.price;
                case 'stock-high':
                    return b.stock - a.stock;
                case 'discount-high':
                    return b.discount - a.discount;
                case 'distance-low':
                    return parseFloat(a.shop.distance.replace(' km', '')) - parseFloat(b.shop.distance.replace(' km', ''));
                default:
                    return 0;
            }
        });
        
        return filteredResults;
    }
    
    showNoResults(query = '') {
        const noResultsDiv = document.getElementById('noResults');
        const resultsContainer = document.getElementById('resultsContainer');
        
        resultsContainer.innerHTML = '';
        noResultsDiv.style.display = 'block';
        document.getElementById('mapSection').style.display = 'none';
        
        // Generate suggestions for similar medicine names
        if (query) {
            const suggestions = this.generateSuggestions(query);
            const suggestionsList = document.getElementById('suggestionsList');
            suggestionsList.innerHTML = '';
            
            suggestions.forEach(suggestion => {
                const li = document.createElement('li');
                li.textContent = suggestion;
                li.addEventListener('click', () => {
                    document.getElementById('medicineSearchInput').value = suggestion;
                    this.searchMedicine();
                });
                suggestionsList.appendChild(li);
            });
        }
    }
    
    generateSuggestions(query) {
        const suggestions = [];
        const queryLower = query.toLowerCase();
        
        // Find medicines with similar names
        this.availableMedicines.forEach(med => {
            const name = med.name.toLowerCase();
            // Simple similarity check
            if (name.includes(queryLower) || queryLower.includes(name)) {
                suggestions.push(med.name);
            }
        });
        
        // Add some common medicine name suggestions
        const commonMedicines = [
            'Paracetamol', 'Aspirin', 'Ibuprofen', 'Cough Syrup', 'Vitamin D3',
            'Amoxicillin', 'Cetirizine', 'Omeprazole', 'Metformin', 'Atorvastatin'
        ];
        
        commonMedicines.forEach(med => {
            if (med.toLowerCase().includes(queryLower) && !suggestions.includes(med)) {
                suggestions.push(med);
            }
        });
        
        return suggestions.slice(0, 5);
    }
    
    openBookingModal(shopId, medicineName, price) {
        const shop = this.shops.find(s => s.id === shopId);
        if (!shop) return;
        
        // Populate booking info
        document.getElementById('bookingInfo').innerHTML = `
            <h4>Booking Details</h4>
            <p><strong>Medicine:</strong> ${medicineName}</p>
            <p><strong>Shop:</strong> ${shop.name}</p>
            <p><strong>Price:</strong> $${price.toFixed(2)} per unit</p>
            <p><strong>Phone:</strong> ${shop.phone}</p>
        `;
        
        // Store booking data for form submission
        document.getElementById('bookingForm').dataset.shopId = shopId;
        document.getElementById('bookingForm').dataset.medicineName = medicineName;
        document.getElementById('bookingForm').dataset.price = price;
        
        this.showModal('bookingModal');
    }
    
    handleBooking(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const booking = {
            id: 'BOOK' + Date.now(),
            shopId: e.target.dataset.shopId,
            medicineName: e.target.dataset.medicineName,
            price: parseFloat(e.target.dataset.price),
            customerName: formData.get('customerName'),
            customerPhone: formData.get('customerPhone'),
            requiredQuantity: parseInt(formData.get('requiredQuantity')),
            pickupTime: formData.get('pickupTime'),
            specialRequests: formData.get('specialRequests'),
            bookingDate: new Date().toISOString(),
            status: 'pending'
        };
        
        this.bookings.push(booking);
        this.saveBookings();
        
        const shop = this.shops.find(s => s.id === booking.shopId);
        
        this.showAlert('success', `Booking request sent to ${shop.name}! They will contact you at ${booking.customerPhone} to confirm availability.`);
        
        this.closeBookingModal();
        
        // Reset form
        e.target.reset();
    }
    
    addToSearchHistory(query) {
        const searchEntry = {
            query,
            timestamp: new Date().toISOString(),
            results: this.availableMedicines.filter(med =>
                med.name.toLowerCase() === query.toLowerCase()
            ).length
        };
        
        // Add to beginning of array and limit to 20 entries
        this.searchHistory.unshift(searchEntry);
        this.searchHistory = this.searchHistory.slice(0, 20);
        
        this.saveSearchHistory();
    }
    
    showHistory() {
        this.loadSearchHistory();
        this.showModal('historyModal');
    }
    
    loadSearchHistory() {
        const historyList = document.getElementById('searchHistoryList');
        historyList.innerHTML = '';
        
        if (this.searchHistory.length === 0) {
            historyList.innerHTML = '<p>No search history available.</p>';
            return;
        }
        
        this.searchHistory.forEach(entry => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <div class="history-item-header">
                    <span class="history-medicine">${entry.query}</span>
                    <span class="history-time">${this.formatTimeAgo(entry.timestamp)}</span>
                </div>
                <div class="history-results">${entry.results} shops found</div>
            `;
            
            historyItem.addEventListener('click', () => {
                document.getElementById('medicineSearchInput').value = entry.query;
                this.closeHistoryModal();
                this.searchMedicine();
            });
            
            historyList.appendChild(historyItem);
        });
    }
    
    showHelp() {
        this.showModal('helpModal');
    }
    
    getDirections(shopId) {
        const shop = this.shops.find(s => s.id === shopId);
        if (shop) {
            // In a real application, this would open Google Maps or similar
            this.showAlert('info', `Directions to ${shop.name} would open in your maps app. Address: ${shop.address}`);
        }
    }
    
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.add('show');
    }
    
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('show');
    }
    
    closeBookingModal() {
        this.closeModal('bookingModal');
    }
    
    closeHistoryModal() {
        this.closeModal('historyModal');
    }
    
    closeHelpModal() {
        this.closeModal('helpModal');
    }
    
    formatTimeAgo(timestamp) {
        const now = new Date();
        const past = new Date(timestamp);
        const diff = now - past;
        
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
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
    
    saveSearchHistory() {
        localStorage.setItem('customerSearchHistory', JSON.stringify(this.searchHistory));
    }
    
    saveBookings() {
        localStorage.setItem('customerBookings', JSON.stringify(this.bookings));
    }
}

// Global functions
window.openBookingModal = function(shopId, medicineName, price) {
    if (window.customerPortal) {
        window.customerPortal.openBookingModal(shopId, medicineName, price);
    }
};

window.getDirections = function(shopId) {
    if (window.customerPortal) {
        window.customerPortal.getDirections(shopId);
    }
};

window.showHistory = function() {
    if (window.customerPortal) {
        window.customerPortal.showHistory();
    }
};

window.showHelp = function() {
    if (window.customerPortal) {
        window.customerPortal.showHelp();
    }
};

window.closeBookingModal = function() {
    if (window.customerPortal) {
        window.customerPortal.closeBookingModal();
    }
};

window.closeHistoryModal = function() {
    if (window.customerPortal) {
        window.customerPortal.closeHistoryModal();
    }
};

window.closeHelpModal = function() {
    if (window.customerPortal) {
        window.customerPortal.closeHelpModal();
    }
};

// Initialize portal when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.customerPortal = new CustomerPortal();
});