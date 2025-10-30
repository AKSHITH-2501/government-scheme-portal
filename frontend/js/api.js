// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// API Helper Functions
class API {
    // Create a new scheme
    static async createScheme(scheme) {
        try {
            this.showLoading();
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/schemes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': 'Bearer ' + token } : {})
                },
                body: JSON.stringify(scheme)
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error:', error);
            this.showError(`Failed to add scheme: ${error.message}`);
            return null;
        } finally {
            this.hideLoading();
        }
    }
    
    // Show loading spinner
    static showLoading() {
        document.getElementById('loadingSpinner').style.display = 'block';
    }
    
    // Hide loading spinner
    static hideLoading() {
        document.getElementById('loadingSpinner').style.display = 'none';
    }
    
    // Generic fetch function with error handling
    static async fetchData(endpoint, options = {}) {
        try {
            this.showLoading();
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error:', error);
            this.showError(`Failed to fetch data: ${error.message}`);
            return null;
        } finally {
            this.hideLoading();
        }
    }
    
    // Show error message
    static showError(message) {
        alert(`Error: ${message}`);
    }
    
    // Get all schemes with optional filters
    static async getSchemes(filters = {}) {
        const queryParams = new URLSearchParams();
        
        Object.keys(filters).forEach(key => {
            if (filters[key] && filters[key] !== '') {
                queryParams.append(key, filters[key]);
            }
        });
        
        const queryString = queryParams.toString();
        const endpoint = `/schemes${queryString ? '?' + queryString : ''}`;
        
        return await this.fetchData(endpoint);
    }
    
    // Search schemes
    static async searchSchemes(query, filters = {}) {
        const queryParams = new URLSearchParams({
            q: query,
            ...filters
        });
        
        return await this.fetchData(`/schemes/search?${queryParams.toString()}`);
    }
    
    // Get scheme by ID
    static async getSchemeById(id) {
        return await this.fetchData(`/schemes/${id}`);
    }

    // Delete scheme by ID
    static async deleteScheme(id) {
        try {
            this.showLoading();
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/schemes/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': 'Bearer ' + token } : {})
                }
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error:', error);
            this.showError(`Failed to delete scheme: ${error.message}`);
            return null;
        } finally {
            this.hideLoading();
        }
    }
    
    // Get featured schemes
    static async getFeaturedSchemes() {
        return await this.fetchData('/schemes/featured');
    }
    
    // Get scheme statistics
    static async getSchemeStats() {
        return await this.fetchData('/schemes/stats');
    }
    
    // Get all categories
    static async getCategories() {
        return await this.fetchData('/categories');
    }
    
    // Get all states
    static async getStates() {
        return await this.fetchData('/states');
    }
    
    // Check API health
    static async checkHealth() {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            if (!response.ok) {
                throw new Error(`API health check failed: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API Health Check Failed:', error);
            this.showError('Backend API is not available. Please make sure the server is running on port 3000.');
            return null;
        }
    }
}

// Utility Functions for Data Processing
const DataUtils = {
    
    // Format currency amount
    formatCurrency: (amount) => {
        if (!amount) return 'Amount not specified';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    },
    
    // Format date
    formatDate: (dateString) => {
        if (!dateString) return 'Date not available';
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },
    
    // Truncate text
    truncateText: (text, maxLength = 150) => {
        if (!text || text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    },
    
    // Get category icon
    getCategoryIcon: (category) => {
        const icons = {
            'Education': 'fas fa-graduation-cap',
            'Healthcare': 'fas fa-heartbeat',
            'Agriculture': 'fas fa-seedling',
            'Employment': 'fas fa-briefcase',
            'Housing': 'fas fa-home',
            'Social Welfare': 'fas fa-users',
            'Women & Child Development': 'fas fa-female',
            'Financial Inclusion': 'fas fa-coins',
            'Senior Citizens': 'fas fa-user-clock',
            'Disability': 'fas fa-wheelchair',
            'Digital India': 'fas fa-laptop',
            'Environment': 'fas fa-leaf',
            'Rural Development': 'fas fa-tractor',
            'Urban Development': 'fas fa-city',
            'Skills & Training': 'fas fa-tools',
            'Business & Entrepreneurship': 'fas fa-chart-line'
        };
        return icons[category] || 'fas fa-folder';
    },
    
    // Get category color
    getCategoryColor: (category) => {
        const colors = {
            'Education': '#28a745',
            'Healthcare': '#dc3545',
            'Agriculture': '#198754',
            'Employment': '#fd7e14',
            'Housing': '#6f42c1',
            'Social Welfare': '#20c997',
            'Women & Child Development': '#e83e8c',
            'Financial Inclusion': '#ffc107'
        };
        return colors[category] || '#6c757d';
    }
};