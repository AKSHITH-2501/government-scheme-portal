// Application State
let currentPage = 1;
let currentFilters = {};
let allSchemes = [];
let allCategories = [];
let allStates = [];

// Check if user is admin (JWT in localStorage, role: 'admin' and not expired)
function isAdmin() {
    const token = localStorage.getItem('token');
    if (!token) {
        console.log('[isAdmin] No token');
        return false;
    }
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('[isAdmin] Token payload:', payload);
        // Must have admin role
        if (!payload || payload.role !== 'admin') {
            console.log('[isAdmin] Not admin role');
            return false;
        }
        // Validate expiration if present (exp is in seconds since epoch)
        if (typeof payload.exp !== 'undefined' && payload.exp * 1000 <= Date.now()) {
            console.log('[isAdmin] Token expired');
            localStorage.removeItem('token');
            return false;
        }
        console.log('[isAdmin] Valid admin');
        return true;
    } catch (e) {
        // If token is malformed, clear it
        console.log('[isAdmin] Malformed token', e);
        localStorage.removeItem('token');
        return false;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Government Scheme Portal');
    // Hide add scheme form if not admin
    if (!isAdmin()) {
      const addForm = document.getElementById('addSchemeFormContainer');
      if (addForm) addForm.style.display = 'none';
    }
    // Check API health first
    const health = await API.checkHealth();
    if (!health) {
        showOfflineMessage();
        return;
    }
    // Initialize navigation
    initializeNavigation();
    // Load initial data
    await loadInitialData();
    // Load home page content
    await loadHomePage();
});

// Show offline message when API is not available
function showOfflineMessage() {
    document.getElementById('featuredSchemes').innerHTML = `
        <div style="text-align: center; padding: 2rem; background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px;">
            <i class="fas fa-exclamation-triangle" style="font-size: 2rem; color: #856404; margin-bottom: 1rem;"></i>
            <h3 style="color: #856404;">Backend API Not Available</h3>
            <p style="color: #856404;">Please start the backend server by running:</p>
            <code style="background: #f8f9fa; padding: 0.5rem; border-radius: 4px;">cd backend && npm install && npm start</code>
            <p style="color: #856404; margin-top: 1rem;">Make sure MongoDB is running and the server starts on port 3000.</p>
        </div>
    `;
}

// Initialize navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all links
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            link.classList.add('active');
            
            // Show corresponding section
            const targetSection = link.getAttribute('href').substring(1);
            showSection(targetSection);
        });
    });
}

// Show specific section
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Load section-specific content
        switch(sectionName) {
            case 'home':
                loadHomePage();
                break;
            case 'schemes':
                loadAllSchemes();
                break;
            case 'categories':
                loadCategories();
                break;
        }
    }
}

// Load initial data (categories and states for filters)
async function loadInitialData() {
    try {
        // Load categories
        const categoriesResponse = await API.getCategories();
        if (categoriesResponse && categoriesResponse.success) {
            allCategories = categoriesResponse.data;
            populateCategoryFilter();
        }
        
        // Load states
        const statesResponse = await API.getStates();
        if (statesResponse && statesResponse.success) {
            allStates = statesResponse.data;
            populateStateFilter();
        }
    } catch (error) {
        console.error('Error loading initial data:', error);
    }
}

// Populate category filter dropdown
function populateCategoryFilter() {
    const categorySelect = document.getElementById('categoryFilter');
    categorySelect.innerHTML = '<option value="">All Categories</option>';
    
    allCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.name;
        option.textContent = category.name;
        categorySelect.appendChild(option);
    });
}

// Populate state filter dropdown
function populateStateFilter() {
    const stateSelect = document.getElementById('stateFilter');
    stateSelect.innerHTML = '<option value="">All States</option>';
    
    allStates.forEach(state => {
        const option = document.createElement('option');
        option.value = state.name;
        option.textContent = state.name;
        stateSelect.appendChild(option);
    });
}

// Load home page content
async function loadHomePage() {
    await Promise.all([
        loadFeaturedSchemes(),
        loadStatistics()
    ]);
}

// Load featured schemes
async function loadFeaturedSchemes() {
    const response = await API.getFeaturedSchemes();
    if (response && response.success) {
        displayFeaturedSchemes(response.data);
    }
}

// Display featured schemes
function displayFeaturedSchemes(schemes) {
    const container = document.getElementById('featuredSchemes');
    
    if (!schemes || schemes.length === 0) {
        container.innerHTML = '<p>No featured schemes available.</p>';
        return;
    }
    
    container.innerHTML = schemes.map(scheme => `
        <div class="scheme-card" onclick="viewScheme('${scheme._id}')">
            <h4>${scheme.title}</h4>
            <span class="category">${scheme.category}</span>
            <span class="type ${scheme.type}">${scheme.type}</span>
            ${scheme.state ? `<span class="type State">${scheme.state}</span>` : ''}
            <p>${DataUtils.truncateText(scheme.shortDescription)}</p>
            <div class="benefits">
                ${scheme.benefits && scheme.benefits.financialAssistance && scheme.benefits.financialAssistance.amount ? 
                    `<div class="amount">${DataUtils.formatCurrency(scheme.benefits.financialAssistance.amount)}</div>` : 
                    '<div class="amount">Benefits Available</div>'
                }
            </div>
        </div>
    `).join('');
}

// Load statistics
async function loadStatistics() {
    const response = await API.getSchemeStats();
    if (response && response.success) {
        displayStatistics(response.data);
    }
}

// Display statistics
function displayStatistics(stats) {
    const container = document.getElementById('statsContainer');
    
    container.innerHTML = `
        <div class="stat-card">
            <span class="number">${stats.total || 0}</span>
            <span class="label">Total Schemes</span>
        </div>
        <div class="stat-card">
            <span class="number">${stats.central || 0}</span>
            <span class="label">Central Schemes</span>
        </div>
        <div class="stat-card">
            <span class="number">${stats.state || 0}</span>
            <span class="label">State Schemes</span>
        </div>
        <div class="stat-card">
            <span class="number">${stats.categories?.length || 0}</span>
            <span class="label">Categories</span>
        </div>
    `;
}

// Load all schemes
async function loadAllSchemes(page = 1) {
    currentPage = page;
    const response = await API.getSchemes({
        page: currentPage,
        limit: 10,
        ...currentFilters
    });
    
    if (response && response.success) {
        allSchemes = response.data;
        displayAllSchemes(response.data);
        updatePagination(response.pagination);
        updateResultsInfo(response.pagination);
    }
}

// Display all schemes
function displayAllSchemes(schemes) {
    const container = document.getElementById('allSchemes');
    if (!schemes || schemes.length === 0) {
        container.innerHTML = '<p>No schemes found matching your criteria.</p>';
        return;
    }
    const admin = isAdmin();
    console.log('[displayAllSchemes] isAdmin:', admin);
    container.innerHTML = schemes.map(scheme => `
        <div class="scheme-item">
            <div onclick="viewScheme('${scheme._id}')" style="cursor:pointer;">
                <h4>${scheme.title}</h4>
                <span class="category">${scheme.category}</span>
                <span class="type ${scheme.type}">${scheme.type}</span>
                ${scheme.state ? `<span class="type State">${scheme.state}</span>` : ''}
                <p>${DataUtils.truncateText(scheme.shortDescription)}</p>
                <div class="benefits">
                    ${scheme.benefits && scheme.benefits.financialAssistance && scheme.benefits.financialAssistance.amount ? 
                        `<div class="amount">${DataUtils.formatCurrency(scheme.benefits.financialAssistance.amount)}</div>` : 
                        '<div class="amount">Benefits Available</div>'
                    }
                </div>
            </div>
            ${admin ? `<button class="edit-btn" onclick="editScheme('${scheme._id}')">Edit</button> <button class="delete-btn" onclick="deleteScheme('${scheme._id}')">Delete</button>` : ''}
        </div>
    `).join('');
}

// Edit scheme logic (global for inline onclick)
window.editScheme = async function(schemeId) {
    try {
        // Fetch scheme details
        const res = await API.getSchemeById(schemeId);
        if (!res || !res.success) {
            alert('Failed to load scheme details');
            return;
        }
        const scheme = res.data;
        document.getElementById('editSchemeId').value = scheme._id;
        document.getElementById('editSchemeTitle').value = scheme.title;
        document.getElementById('editSchemeCategory').value = scheme.category;
        document.getElementById('editSchemeType').value = scheme.type;
        document.getElementById('editSchemeState').value = scheme.state || '';
        document.getElementById('editSchemeShortDesc').value = scheme.shortDescription;
        document.getElementById('editSchemeModal').style.display = 'block';
    } catch (err) {
        alert('Error loading scheme for edit');
    }
}

// Close edit modal
window.closeEditSchemeModal = function() {
    document.getElementById('editSchemeModal').style.display = 'none';
}

// Delete scheme function (must be global)
window.deleteScheme = async function(schemeId) {
    if (!confirm('Are you sure you want to delete this scheme?')) return;
    const result = await API.deleteScheme(schemeId);
    if (result && result.success) {
        alert('Scheme deleted successfully!');
        // Reload the schemes list
        loadAllSchemes(currentPage);
    }
}

// Load categories
async function loadCategories() {
    if (allCategories.length === 0) {
        const response = await API.getCategories();
        if (response && response.success) {
            allCategories = response.data;
        }
    }
    
    displayCategories(allCategories);
}

// Display categories
function displayCategories(categories) {
    const container = document.getElementById('categoriesGrid');
    
    if (!categories || categories.length === 0) {
        container.innerHTML = '<p>No categories available.</p>';
        return;
    }
    
    container.innerHTML = categories.map(category => `
        <div class="category-card" onclick="filterByCategory('${category.name}')">
            <i class="${DataUtils.getCategoryIcon(category.name)}"></i>
            <h4>${category.name}</h4>
            <p>${DataUtils.truncateText(category.description, 100)}</p>
            <span class="count">${category.schemeCount || 0} schemes</span>
        </div>
    `).join('');
}

// Search schemes
async function searchSchemes() {
    const query = document.getElementById('searchInput').value.trim();
    
    if (query.length < 2) {
        alert('Please enter at least 2 characters to search.');
        return;
    }
    
    const response = await API.searchSchemes(query, currentFilters);
    
    if (response && response.success) {
        // Switch to schemes section to show results
        showSection('schemes');
        
        // Update the schemes display
        displayAllSchemes(response.data);
        updatePagination(response.pagination);
        updateResultsInfo(response.pagination, `Search results for "${query}"`);
    }
}

// Filter functions
function filterByType(type) {
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    event.target.classList.add('active');
    
    // Update filters
    if (type === 'all') {
        delete currentFilters.type;
    } else {
        currentFilters.type = type;
    }
    
    // Reload schemes with new filter
    loadAllSchemes(1);
}

function filterByCategory(categoryName = null) {
    const categorySelect = document.getElementById('categoryFilter');
    
    if (categoryName) {
        categorySelect.value = categoryName;
        currentFilters.category = categoryName;
        
        // Switch to schemes section
        showSection('schemes');
    } else {
        const selectedCategory = categorySelect.value;
        if (selectedCategory) {
            currentFilters.category = selectedCategory;
        } else {
            delete currentFilters.category;
        }
    }
    
    // Reload schemes with new filter
    loadAllSchemes(1);
}

function filterByState() {
    const stateSelect = document.getElementById('stateFilter');
    const selectedState = stateSelect.value;
    
    if (selectedState) {
        currentFilters.state = selectedState;
    } else {
        delete currentFilters.state;
    }
    
    // Reload schemes with new filter
    loadAllSchemes(1);
}

// Sort schemes
function sortSchemes() {
    const sortBy = document.getElementById('sortBy').value;
    // Note: This would typically be handled by the backend API
    // For now, we'll just reload the schemes
    loadAllSchemes(1);
}

// Pagination functions
function previousPage() {
    if (currentPage > 1) {
        loadAllSchemes(currentPage - 1);
    }
}

function nextPage() {
    loadAllSchemes(currentPage + 1);
}

// Update pagination controls
function updatePagination(pagination) {
    if (!pagination) return;
    
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageInfo = document.getElementById('pageInfo');
    
    prevBtn.disabled = !pagination.hasPrev;
    nextBtn.disabled = !pagination.hasNext;
    pageInfo.textContent = `Page ${pagination.currentPage} of ${pagination.totalPages}`;
}

// Update results info
function updateResultsInfo(pagination, customMessage = null) {
    const resultsCount = document.getElementById('resultsCount');
    
    if (customMessage) {
        resultsCount.textContent = `${customMessage} - ${pagination.totalSchemes} schemes found`;
    } else {
        resultsCount.textContent = `Showing ${pagination.totalSchemes} schemes`;
    }
}

// View scheme details
async function viewScheme(schemeId) {
    const response = await API.getSchemeById(schemeId);
    
    if (response && response.success) {
        displaySchemeModal(response.data);
    }
}

// Display scheme in modal
function displaySchemeModal(scheme) {
    const modal = document.getElementById('schemeModal');
    const detailsContainer = document.getElementById('schemeDetails');
    
    detailsContainer.innerHTML = `
        <h2>${scheme.title}</h2>
        <div style="margin: 1rem 0;">
            <span class="category">${scheme.category}</span>
            <span class="type ${scheme.type}">${scheme.type}</span>
            ${scheme.state ? `<span class="type State">${scheme.state}</span>` : ''}
        </div>
        
        <h3>Description</h3>
        <p>${scheme.description}</p>
        
        ${scheme.benefits ? `
            <h3>Benefits</h3>
            ${scheme.benefits.financialAssistance && scheme.benefits.financialAssistance.amount ? 
                `<p><strong>Financial Assistance:</strong> ${DataUtils.formatCurrency(scheme.benefits.financialAssistance.amount)} 
                (${scheme.benefits.financialAssistance.frequency || 'One-time'})</p>` : ''
            }
            ${scheme.benefits.nonFinancialBenefits && scheme.benefits.nonFinancialBenefits.length > 0 ? `
                <p><strong>Other Benefits:</strong></p>
                <ul>
                    ${scheme.benefits.nonFinancialBenefits.map(benefit => `<li>${benefit}</li>`).join('')}
                </ul>
            ` : ''}
        ` : ''}
        
        ${scheme.eligibility ? `
            <h3>Eligibility Criteria</h3>
            <ul>
                <li><strong>Age Range:</strong> ${scheme.eligibility.ageRange.min} - ${scheme.eligibility.ageRange.max} years</li>
                <li><strong>Gender:</strong> ${scheme.eligibility.gender}</li>
                ${scheme.eligibility.incomeLimit ? `<li><strong>Income Limit:</strong> ${DataUtils.formatCurrency(scheme.eligibility.incomeLimit)} annually</li>` : ''}
                ${scheme.eligibility.education !== 'Any' ? `<li><strong>Education:</strong> ${scheme.eligibility.education}</li>` : ''}
                ${scheme.eligibility.employment !== 'Any' ? `<li><strong>Employment:</strong> ${scheme.eligibility.employment}</li>` : ''}
            </ul>
            ${scheme.eligibility.specialConditions && scheme.eligibility.specialConditions.length > 0 ? `
                <p><strong>Special Conditions:</strong></p>
                <ul>
                    ${scheme.eligibility.specialConditions.map(condition => `<li>${condition}</li>`).join('')}
                </ul>
            ` : ''}
        ` : ''}
        
        ${scheme.applicationProcess ? `
            <h3>How to Apply</h3>
            <p>${scheme.applicationProcess.howToApply}</p>
            ${scheme.applicationProcess.requiredDocuments && scheme.applicationProcess.requiredDocuments.length > 0 ? `
                <p><strong>Required Documents:</strong></p>
                <ul>
                    ${scheme.applicationProcess.requiredDocuments.map(doc => `<li>${doc}</li>`).join('')}
                </ul>
            ` : ''}
            <p><strong>Application Fee:</strong> ${DataUtils.formatCurrency(scheme.applicationProcess.applicationFee.amount)}</p>
            <p><strong>Processing Time:</strong> ${scheme.applicationProcess.processingTime}</p>
            ${scheme.applicationProcess.onlinePortal && scheme.applicationProcess.onlinePortal.available ? `
                <p><strong>Online Portal:</strong> <a href="${scheme.applicationProcess.onlinePortal.url}" target="_blank">Apply Online</a></p>
            ` : ''}
        ` : ''}
        
        ${scheme.contactInfo ? `
            <h3>Contact Information</h3>
            <p><strong>Department:</strong> ${scheme.contactInfo.department}</p>
            ${scheme.contactInfo.phone ? `<p><strong>Phone:</strong> ${scheme.contactInfo.phone}</p>` : ''}
            ${scheme.contactInfo.email ? `<p><strong>Email:</strong> ${scheme.contactInfo.email}</p>` : ''}
            ${scheme.contactInfo.website ? `<p><strong>Website:</strong> <a href="${scheme.contactInfo.website}" target="_blank">${scheme.contactInfo.website}</a></p>` : ''}
        ` : ''}
        
        ${scheme.launchDate ? `<p><strong>Launch Date:</strong> ${DataUtils.formatDate(scheme.launchDate)}</p>` : ''}
    `;
    
    modal.style.display = 'block';
}

// Close modal
function closeModal() {
    document.getElementById('schemeModal').style.display = 'none';
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('schemeModal');
    if (event.target === modal) {
        closeModal();
    }
});

// Handle Enter key in search
document.getElementById('searchInput').addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        searchSchemes();
    }
});