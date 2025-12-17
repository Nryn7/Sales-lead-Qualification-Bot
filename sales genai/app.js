// ============================================
// SALES LEAD QUALIFICATION BOT - MAIN APP LOGIC
// ============================================

// State Management
const AppState = {
    leads: [],
    filteredLeads: [],
    isAdminLoggedIn: false,
    currentFilters: {
        search: '',
        experience: '',
        timeline: ''
    }
};

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadLeadsFromStorage();
    generateFormFields();
    attachEventListeners();
    checkAdminSession();
}

// ============================================
// FORM GENERATION
// ============================================
function generateFormFields() {
    const formFieldsContainer = document.getElementById('formFields');

    CONFIG.QUALIFICATION_QUESTIONS.forEach(field => {
        const formGroup = createFormField(field);
        formFieldsContainer.appendChild(formGroup);
    });
}

function createFormField(field) {
    const formGroup = document.createElement('div');
    formGroup.className = 'form-group';

    // Label
    const label = document.createElement('label');
    label.htmlFor = field.id;
    label.className = `form-label ${field.required ? 'required' : ''}`;
    label.textContent = field.label;
    formGroup.appendChild(label);

    // Input element
    let inputElement;

    if (field.type === 'select') {
        inputElement = document.createElement('select');
        inputElement.className = 'form-select';

        field.options.forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option.value;
            optionElement.textContent = option.label;
            inputElement.appendChild(optionElement);
        });
    } else if (field.type === 'textarea') {
        inputElement = document.createElement('textarea');
        inputElement.className = 'form-textarea';
        inputElement.placeholder = field.placeholder || '';
        if (field.validation?.maxLength) {
            inputElement.maxLength = field.validation.maxLength;
        }
    } else {
        inputElement = document.createElement('input');
        inputElement.type = field.type;
        inputElement.className = 'form-input';
        inputElement.placeholder = field.placeholder || '';
    }

    inputElement.id = field.id;
    inputElement.name = field.id;
    if (field.required) {
        inputElement.required = true;
    }

    formGroup.appendChild(inputElement);

    // Error message container
    const errorDiv = document.createElement('div');
    errorDiv.id = `${field.id}-error`;
    errorDiv.className = 'form-error hidden';
    formGroup.appendChild(errorDiv);

    return formGroup;
}

// ============================================
// FORM VALIDATION & SUBMISSION
// ============================================
function attachEventListeners() {
    // Form submission
    const leadForm = document.getElementById('leadForm');
    leadForm.addEventListener('submit', handleFormSubmit);

    // Admin toggle
    const adminToggleBtn = document.getElementById('adminToggleBtn');
    adminToggleBtn.addEventListener('click', toggleAdminPanel);

    // Admin login
    const adminLoginForm = document.getElementById('adminLoginForm');
    adminLoginForm.addEventListener('submit', handleAdminLogin);

    // Admin logout
    const adminLogoutBtn = document.getElementById('adminLogoutBtn');
    adminLogoutBtn.addEventListener('click', handleAdminLogout);

    // Filters
    const searchFilter = document.getElementById('searchFilter');
    const experienceFilter = document.getElementById('experienceFilter');
    const timelineFilter = document.getElementById('timelineFilter');
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');
    const exportLeadsBtn = document.getElementById('exportLeadsBtn');

    searchFilter.addEventListener('input', handleFilterChange);
    experienceFilter.addEventListener('change', handleFilterChange);
    timelineFilter.addEventListener('change', handleFilterChange);
    clearFiltersBtn.addEventListener('click', clearFilters);
    exportLeadsBtn.addEventListener('click', exportLeadsToCSV);
}

function handleFormSubmit(e) {
    e.preventDefault();

    // Clear previous errors
    document.querySelectorAll('.form-error').forEach(el => {
        el.classList.add('hidden');
        el.textContent = '';
    });
    document.querySelectorAll('.error').forEach(el => {
        el.classList.remove('error');
    });

    // Validate form
    const formData = {};
    let isValid = true;

    CONFIG.QUALIFICATION_QUESTIONS.forEach(field => {
        const input = document.getElementById(field.id);
        const value = input.value.trim();

        // Required validation
        if (field.required && !value) {
            showFieldError(field.id, 'This field is required');
            isValid = false;
            return;
        }

        // Pattern validation
        if (value && field.validation?.pattern && !field.validation.pattern.test(value)) {
            let errorMsg = 'Invalid format';
            if (field.type === 'email') errorMsg = 'Please enter a valid email address';
            if (field.type === 'tel') errorMsg = 'Please enter a valid phone number';
            showFieldError(field.id, errorMsg);
            isValid = false;
            return;
        }

        // Min length validation
        if (value && field.validation?.minLength && value.length < field.validation.minLength) {
            showFieldError(field.id, `Minimum ${field.validation.minLength} characters required`);
            isValid = false;
            return;
        }

        formData[field.id] = value;
    });

    if (!isValid) {
        showAlert(CONFIG.MESSAGES.FORM_ERROR, 'error');
        return;
    }

    // Save lead
    const lead = {
        id: generateId(),
        ...formData,
        submittedAt: new Date().toISOString(),
        priority: calculateLeadPriority(formData)
    };

    AppState.leads.push(lead);
    saveLeadsToStorage();

    // Show success message
    showAlert(CONFIG.MESSAGES.FORM_SUCCESS, 'success');

    // Reset form
    document.getElementById('leadForm').reset();

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorDiv = document.getElementById(`${fieldId}-error`);

    input.classList.add('error');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function calculateLeadPriority(formData) {
    let score = 0;

    // Experience scoring
    const expMap = { 'none': 0, '1-2': 1, '3-5': 2, '5-10': 3, '10+': 4 };
    score += (expMap[formData.experience] || 0) * 10;

    // Budget scoring
    const budgetMap = { 'under-5k': 1, '5k-20k': 2, '20k-50k': 3, '50k-100k': 4, '100k+': 5 };
    score += (budgetMap[formData.budget] || 0) * 15;

    // Timeline scoring (urgency)
    const timelineMap = { 'immediate': 5, '1-3months': 4, '3-6months': 3, '6months+': 2, 'exploring': 1 };
    score += (timelineMap[formData.timeline] || 0) * 10;

    // Determine priority
    if (score >= 60) return 'high';
    if (score >= 35) return 'medium';
    return 'low';
}

// ============================================
// ADMIN PANEL
// ============================================
function toggleAdminPanel() {
    const adminPanel = document.getElementById('adminPanel');
    const applicationSection = document.getElementById('applicationSection');

    if (adminPanel.classList.contains('active')) {
        adminPanel.classList.remove('active');
        applicationSection.style.display = 'block';
    } else {
        adminPanel.classList.add('active');
        applicationSection.style.display = 'none';

        if (AppState.isAdminLoggedIn) {
            showAdminDashboard();
        }
    }
}

function handleAdminLogin(e) {
    e.preventDefault();

    const passwordInput = document.getElementById('adminPassword');
    const password = passwordInput.value;

    // Simple hash comparison (for demo purposes)
    const hashedPassword = simpleHash(password);

    if (hashedPassword === CONFIG.ADMIN_PASSWORD_HASH) {
        AppState.isAdminLoggedIn = true;
        sessionStorage.setItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION, 'true');
        showAlert(CONFIG.MESSAGES.ADMIN_LOGIN_SUCCESS, 'success');
        showAdminDashboard();
        passwordInput.value = '';
    } else {
        showAlert(CONFIG.MESSAGES.ADMIN_LOGIN_FAILED, 'error');
        passwordInput.value = '';
        passwordInput.focus();
    }
}

function handleAdminLogout() {
    AppState.isAdminLoggedIn = false;
    sessionStorage.removeItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION);

    document.getElementById('adminLogin').classList.remove('hidden');
    document.getElementById('adminDashboard').classList.add('hidden');

    const adminPanel = document.getElementById('adminPanel');
    adminPanel.classList.remove('active');
    document.getElementById('applicationSection').style.display = 'block';
}

function checkAdminSession() {
    const session = sessionStorage.getItem(CONFIG.STORAGE_KEYS.ADMIN_SESSION);
    if (session === 'true') {
        AppState.isAdminLoggedIn = true;
    }
}

function showAdminDashboard() {
    document.getElementById('adminLogin').classList.add('hidden');
    document.getElementById('adminDashboard').classList.remove('hidden');

    displayLeads();
    displayStats();
}

// ============================================
// LEAD DISPLAY & FILTERING
// ============================================
function displayLeads() {
    const container = document.getElementById('leadsContainer');

    // Apply filters
    applyFilters();

    if (AppState.filteredLeads.length === 0) {
        container.innerHTML = `
      <div class="text-center text-muted" style="padding: 3rem;">
        <h3>${CONFIG.MESSAGES.NO_LEADS}</h3>
      </div>
    `;
        return;
    }

    container.innerHTML = '';

    // Sort by date (newest first)
    const sortedLeads = [...AppState.filteredLeads].sort((a, b) =>
        new Date(b.submittedAt) - new Date(a.submittedAt)
    );

    sortedLeads.forEach(lead => {
        const leadCard = createLeadCard(lead);
        container.appendChild(leadCard);
    });
}

function createLeadCard(lead) {
    const card = document.createElement('div');
    card.className = 'lead-card';

    const priorityBadge = `<span class="badge badge-${lead.priority}">${lead.priority.toUpperCase()}</span>`;
    const date = new Date(lead.submittedAt).toLocaleString();

    card.innerHTML = `
    <div class="lead-header">
      <div>
        <div class="lead-name">${sanitizeHTML(lead.name)}</div>
        <div class="lead-date">Submitted: ${date}</div>
      </div>
      ${priorityBadge}
    </div>
    
    <div class="lead-details">
      <div class="lead-detail">
        <span class="lead-detail-label">Email</span>
        <span class="lead-detail-value">${sanitizeHTML(lead.email)}</span>
      </div>
      <div class="lead-detail">
        <span class="lead-detail-label">Phone</span>
        <span class="lead-detail-value">${sanitizeHTML(lead.phone)}</span>
      </div>
      <div class="lead-detail">
        <span class="lead-detail-label">Company</span>
        <span class="lead-detail-value">${sanitizeHTML(lead.company)}</span>
      </div>
      <div class="lead-detail">
        <span class="lead-detail-label">Role</span>
        <span class="lead-detail-value">${sanitizeHTML(lead.role)}</span>
      </div>
      <div class="lead-detail">
        <span class="lead-detail-label">Experience</span>
        <span class="lead-detail-value">${sanitizeHTML(lead.experience)}</span>
      </div>
      <div class="lead-detail">
        <span class="lead-detail-label">Interest Area</span>
        <span class="lead-detail-value">${sanitizeHTML(lead.interest)}</span>
      </div>
      <div class="lead-detail">
        <span class="lead-detail-label">Budget</span>
        <span class="lead-detail-value">${sanitizeHTML(lead.budget)}</span>
      </div>
      <div class="lead-detail">
        <span class="lead-detail-label">Timeline</span>
        <span class="lead-detail-value">${sanitizeHTML(lead.timeline)}</span>
      </div>
    </div>
    
    ${lead.message ? `
      <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(255,255,255,0.1);">
        <div class="lead-detail-label">Additional Information</div>
        <div class="lead-detail-value" style="margin-top: 0.5rem;">${sanitizeHTML(lead.message)}</div>
      </div>
    ` : ''}
  `;

    return card;
}

function displayStats() {
    const statsSection = document.getElementById('statsSection');

    const total = AppState.leads.length;
    const high = AppState.leads.filter(l => l.priority === 'high').length;
    const medium = AppState.leads.filter(l => l.priority === 'medium').length;
    const low = AppState.leads.filter(l => l.priority === 'low').length;

    statsSection.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; padding: 1rem; background: var(--color-bg-medium); border-radius: var(--radius-lg);">
      <div style="text-align: center;">
        <div style="font-size: 2rem; font-weight: 700; color: var(--color-primary);">${total}</div>
        <div style="font-size: 0.875rem; color: var(--color-text-muted);">Total Leads</div>
      </div>
      <div style="text-align: center;">
        <div style="font-size: 2rem; font-weight: 700; color: var(--color-success);">${high}</div>
        <div style="font-size: 0.875rem; color: var(--color-text-muted);">High Priority</div>
      </div>
      <div style="text-align: center;">
        <div style="font-size: 2rem; font-weight: 700; color: var(--color-warning);">${medium}</div>
        <div style="font-size: 0.875rem; color: var(--color-text-muted);">Medium Priority</div>
      </div>
      <div style="text-align: center;">
        <div style="font-size: 2rem; font-weight: 700; color: var(--color-text-muted);">${low}</div>
        <div style="font-size: 0.875rem; color: var(--color-text-muted);">Low Priority</div>
      </div>
    </div>
  `;
}

function handleFilterChange() {
    AppState.currentFilters.search = document.getElementById('searchFilter').value.toLowerCase();
    AppState.currentFilters.experience = document.getElementById('experienceFilter').value;
    AppState.currentFilters.timeline = document.getElementById('timelineFilter').value;

    displayLeads();
}

function applyFilters() {
    AppState.filteredLeads = AppState.leads.filter(lead => {
        // Search filter
        if (AppState.currentFilters.search) {
            const searchTerm = AppState.currentFilters.search;
            const searchableText = `${lead.name} ${lead.email} ${lead.company}`.toLowerCase();
            if (!searchableText.includes(searchTerm)) return false;
        }

        // Experience filter
        if (AppState.currentFilters.experience && lead.experience !== AppState.currentFilters.experience) {
            return false;
        }

        // Timeline filter
        if (AppState.currentFilters.timeline && lead.timeline !== AppState.currentFilters.timeline) {
            return false;
        }

        return true;
    });
}

function clearFilters() {
    document.getElementById('searchFilter').value = '';
    document.getElementById('experienceFilter').value = '';
    document.getElementById('timelineFilter').value = '';

    AppState.currentFilters = { search: '', experience: '', timeline: '' };
    displayLeads();
}

// ============================================
// DATA EXPORT
// ============================================
function exportLeadsToCSV() {
    if (AppState.leads.length === 0) {
        showAlert('No leads to export', 'info');
        return;
    }

    const headers = ['Name', 'Email', 'Phone', 'Company', 'Role', 'Experience', 'Interest', 'Budget', 'Timeline', 'Priority', 'Submitted At', 'Message'];
    const rows = AppState.leads.map(lead => [
        lead.name,
        lead.email,
        lead.phone,
        lead.company,
        lead.role,
        lead.experience,
        lead.interest,
        lead.budget,
        lead.timeline,
        lead.priority,
        new Date(lead.submittedAt).toLocaleString(),
        lead.message || ''
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
        csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    showAlert('Leads exported successfully!', 'success');
}

// ============================================
// LOCAL STORAGE
// ============================================
function saveLeadsToStorage() {
    try {
        localStorage.setItem(CONFIG.STORAGE_KEYS.LEADS, JSON.stringify(AppState.leads));
    } catch (e) {
        console.error('Failed to save leads:', e);
        showAlert('Failed to save data. Storage may be full.', 'error');
    }
}

function loadLeadsFromStorage() {
    try {
        const stored = localStorage.getItem(CONFIG.STORAGE_KEYS.LEADS);
        if (stored) {
            AppState.leads = JSON.parse(stored);
            AppState.filteredLeads = [...AppState.leads];
        }
    } catch (e) {
        console.error('Failed to load leads:', e);
        AppState.leads = [];
        AppState.filteredLeads = [];
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function sanitizeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function showAlert(message, type = 'info') {
    const container = document.getElementById('alertContainer');

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    container.appendChild(alert);

    setTimeout(() => {
        alert.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => alert.remove(), 300);
    }, 4000);
}

// Add fadeOut animation
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeOut {
    from { opacity: 1; transform: translateY(0); }
    to { opacity: 0; transform: translateY(-10px); }
  }
`;
document.head.appendChild(style);
