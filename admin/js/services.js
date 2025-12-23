// Admin Services Management JavaScript
// Note: API_BASE_URL and getAuthHeaders are now in config.js

let currentService = null;

document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOM Content Loaded - Starting initialization');
    console.log('Admin Token:', localStorage.getItem('adminToken'));
    
    await loadServices();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    console.log('Setting up event listeners');
    
    const createBtn = document.getElementById('createServiceBtn');
    const closeBtn = document.querySelector('.close');
    const serviceForm = document.getElementById('serviceForm');
    const modal = document.getElementById('serviceModal');
    
    console.log('Create Button:', createBtn);
    console.log('Close Button:', closeBtn);
    console.log('Service Form:', serviceForm);
    console.log('Modal:', modal);
    
    if (createBtn) {
        createBtn.addEventListener('click', (e) => {
            console.log('Create Service button clicked!');
            e.preventDefault();
            openServiceModal();
        });
        console.log('Create button listener attached');
    } else {
        console.error('CREATE BUTTON NOT FOUND!');
    }
    
    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            console.log('Close button clicked');
            closeModal();
        });
    } else {
        console.warn('Close button not found');
    }
    
    if (serviceForm) {
        serviceForm.addEventListener('submit', (e) => {
            console.log('Form submit event triggered');
            handleServiceSubmit(e);
        });
        console.log('Form submit listener attached');
    } else {
        console.error('SERVICE FORM NOT FOUND!');
    }
    
    // Close modal when clicking outside
    if (modal) {
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                console.log('Clicked outside modal');
                closeModal();
            }
        });
    }
}

// Load All Services
async function loadServices() {
    console.log('Loading services...');
    
    try {
        const headers = getAuthHeaders();
        console.log('Auth headers:', headers);
        
        const response = await fetch(`${API_BASE_URL}/admin/services`, {
            headers: headers
        });
        
        console.log('Load services response status:', response.status);
        
        const services = await response.json();
        console.log('Loaded services:', services);
        
        if (response.ok) {
            displayServices(services);
        } else {
            console.error('Failed to load services:', services);
            showNotification('Failed to load services', 'error');
        }
    } catch (error) {
        console.error('Error loading services:', error);
        showNotification('Error loading services: ' + error.message, 'error');
    }
}

// Display Services
function displayServices(services) {
    console.log('Displaying services:', services.length);
    
    const container = document.getElementById('servicesContainer');
    
    if (!container) {
        console.error('Services container not found!');
        return;
    }
    
    container.innerHTML = '';
    
    if (services.length === 0) {
        container.innerHTML = '<p class="no-data">No services created yet. Click "Create New Service" to get started.</p>';
        return;
    }
    
    services.forEach(service => {
        const card = document.createElement('div');
        card.className = 'service-card';
        card.innerHTML = `
            <div class="service-header">
                <h3>${service.name}</h3>
                <span class="status-badge ${service.isPublished ? 'status-published' : 'status-unpublished'}">
                    ${service.isPublished ? 'Published' : 'Unpublished'}
                </span>
            </div>
            <div class="service-details">
                <p><strong>Type:</strong> ${service.type}</p>
                <p><strong>Duration:</strong> ${service.duration} minutes</p>
                <p><strong>Max Capacity:</strong> ${service.maxCapacity}</p>
                <p><strong>Price:</strong> ₹${service.price}</p>
                ${service.advancePayment ? '<p><strong>Advance Payment Required</strong></p>' : ''}
                ${service.description ? `<p><strong>Description:</strong> ${service.description}</p>` : ''}
            </div>
            <div class="service-actions">
                <button onclick="editService('${service._id}')" class="btn-secondary btn-sm">Edit</button>
                <button onclick="togglePublish('${service._id}', ${service.isPublished})" class="btn-primary btn-sm">
                    ${service.isPublished ? 'Unpublish' : 'Publish'}
                </button>
                <button onclick="toggleAvailability('${service._id}', ${service.isActive})" class="btn-${service.isActive ? 'danger' : 'success'} btn-sm">
                    ${service.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button onclick="deleteService('${service._id}')" class="btn-danger btn-sm">Delete</button>
            </div>
        `;
        container.appendChild(card);
    });
    
    console.log('Services displayed successfully');
}

// Open Service Modal
function openServiceModal(service = null) {
    console.log('Opening service modal, service:', service);
    
    currentService = service;
    const modal = document.getElementById('serviceModal');
    const form = document.getElementById('serviceForm');
    
    if (!modal) {
        console.error('Modal element not found!');
        return;
    }
    
    if (!form) {
        console.error('Form element not found!');
        return;
    }
    
    form.reset();
    
    if (service) {
        console.log('Editing existing service');
        document.getElementById('modalTitle').textContent = 'Edit Service';
        document.getElementById('serviceName').value = service.name;
        document.getElementById('serviceType').value = service.type;
        document.getElementById('duration').value = service.duration;
        document.getElementById('maxCapacity').value = service.maxCapacity;
        document.getElementById('price').value = service.price;
        document.getElementById('advancePayment').checked = service.advancePayment;
        document.getElementById('manualConfirmation').checked = service.manualConfirmation;
        document.getElementById('description').value = service.description || '';
    } else {
        console.log('Creating new service');
        document.getElementById('modalTitle').textContent = 'Create New Service';
    }
    
    modal.style.display = 'block';
    console.log('Modal opened, display:', modal.style.display);
}

// Close Modal
function closeModal() {
    console.log('Closing modal');
    const modal = document.getElementById('serviceModal');
    if (modal) {
        modal.style.display = 'none';
        console.log('Modal closed');
    }
    currentService = null;
}

// Handle Service Form Submit
async function handleServiceSubmit(e) {
    e.preventDefault();
    console.log('Form submitted!');
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';
    
    const serviceData = {
        name: document.getElementById('serviceName').value.trim(),
        type: document.getElementById('serviceType').value,
        duration: parseInt(document.getElementById('duration').value),
        maxCapacity: parseInt(document.getElementById('maxCapacity').value),
        price: parseFloat(document.getElementById('price').value),
        advancePayment: document.getElementById('advancePayment').checked,
        manualConfirmation: document.getElementById('manualConfirmation').checked,
        description: document.getElementById('description').value.trim()
    };
    
    console.log('Service data to submit:', serviceData);
    
    // Validation
    if (!serviceData.name) {
        console.error('Validation failed: Service name is required');
        showNotification('Please enter service name', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        return;
    }
    
    if (!serviceData.type) {
        console.error('Validation failed: Service type is required');
        showNotification('Please select service type', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        return;
    }
    
    try {
        const url = currentService 
            ? `${API_BASE_URL}/admin/services/${currentService._id}`
            : `${API_BASE_URL}/admin/services`;
        
        const method = currentService ? 'PUT' : 'POST';
        
        console.log('Submitting to:', url);
        console.log('Method:', method);
        
        const headers = getAuthHeaders();
        console.log('Request headers:', headers);
        
        const response = await fetch(url, {
            method,
            headers: headers,
            body: JSON.stringify(serviceData)
        });
        
        console.log('Response status:', response.status);
        
        const result = await response.json();
        console.log('Response data:', result);
        
        if (response.ok) {
            console.log('Service saved successfully!');
            closeModal();
            await loadServices();
            showNotification(
                currentService ? 'Service updated successfully!' : 'Service created successfully!',
                'success'
            );
        } else {
            console.error('Failed to save service:', result);
            showNotification(result.message || 'Failed to save service', 'error');
        }
    } catch (error) {
        console.error('Error saving service:', error);
        showNotification('Network error: ' + error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

// Edit Service
async function editService(serviceId) {
    console.log('Editing service:', serviceId);
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/services/${serviceId}`, {
            headers: getAuthHeaders()
        });
        
        const service = await response.json();
        console.log('Loaded service for editing:', service);
        
        if (response.ok) {
            openServiceModal(service);
        } else {
            console.error('Failed to load service:', service);
            showNotification('Failed to load service', 'error');
        }
    } catch (error) {
        console.error('Error loading service:', error);
        showNotification('Error loading service: ' + error.message, 'error');
    }
}

// Toggle Publish Status
async function togglePublish(serviceId, currentStatus) {
    console.log('Toggling publish status for:', serviceId, 'Current:', currentStatus);
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/services/${serviceId}/publish`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify({ isPublished: !currentStatus })
        });
        
        console.log('Toggle publish response:', response.status);
        
        if (response.ok) {
            await loadServices();
            showNotification(
                `Service ${!currentStatus ? 'published' : 'unpublished'} successfully!`,
                'success'
            );
        } else {
            const error = await response.json();
            console.error('Failed to toggle publish:', error);
            showNotification('Failed to update publish status', 'error');
        }
    } catch (error) {
        console.error('Error toggling publish status:', error);
        showNotification('Error updating service: ' + error.message, 'error');
    }
}

// Toggle Availability
async function toggleAvailability(serviceId, currentStatus) {
    console.log('Toggling availability for:', serviceId, 'Current:', currentStatus);
    
    const action = currentStatus ? 'deactivate' : 'activate';
    if (!confirm(`Are you sure you want to ${action} this service?`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/services/${serviceId}/availability`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify({ isActive: !currentStatus })
        });
        
        console.log('Toggle availability response:', response.status);
        
        if (response.ok) {
            await loadServices();
            showNotification(
                `Service ${!currentStatus ? 'activated' : 'deactivated'} successfully!`,
                'success'
            );
        } else {
            const error = await response.json();
            console.error('Failed to toggle availability:', error);
            showNotification('Failed to update availability', 'error');
        }
    } catch (error) {
        console.error('Error toggling availability:', error);
        showNotification('Error updating service: ' + error.message, 'error');
    }
}

// Delete Service
async function deleteService(serviceId) {
    console.log('Deleting service:', serviceId);
    
    if (!confirm('Are you sure you want to delete this service? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/services/${serviceId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        
        console.log('Delete response:', response.status);
        
        if (response.ok) {
            await loadServices();
            showNotification('Service deleted successfully!', 'success');
        } else {
            const error = await response.json();
            console.error('Failed to delete:', error);
            showNotification('Failed to delete service', 'error');
        }
    } catch (error) {
        console.error('Error deleting service:', error);
        showNotification('Error deleting service: ' + error.message, 'error');
    }
}

// Show Notification
function showNotification(message, type = 'success') {
    console.log('Showing notification:', message, type);
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.backgroundColor = type === 'success' ? '#10b981' : '#ef4444';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}