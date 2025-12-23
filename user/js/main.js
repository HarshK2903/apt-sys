// User Main JavaScript
const API_BASE_URL = 'http://localhost:5001/api';
document.addEventListener('DOMContentLoaded', async () => {
    await loadServices();
});

// Load Available Services
async function loadServices() {
    try {
        const response = await fetch(`${API_BASE_URL}/services`);
        const services = await response.json();
        
        if (response.ok) {
            displayServices(services);
        }
    } catch (error) {
        console.error('Error loading services:', error);
        showError('Failed to load services. Please try again later.');
    }
}

// Display Services
function displayServices(services) {
    const container = document.getElementById('servicesContainer');
    container.innerHTML = '';
    
    if (services.length === 0) {
        container.innerHTML = '<p class="no-services">No services available at the moment.</p>';
        return;
    }
    
    services.forEach(service => {
        const card = document.createElement('div');
        card.className = 'service-card';
        card.innerHTML = `
            <div class="service-icon">${getServiceIcon(service.type)}</div>
            <h3>${service.name}</h3>
            <p class="service-type">${service.type}</p>
            <p class="service-description">${service.description || 'Professional service booking'}</p>
            <div class="service-info">
                <div class="info-item">
                    <span class="label">Duration:</span>
                    <span class="value">${service.duration} min</span>
                </div>
                <div class="info-item">
                    <span class="label">Price:</span>
                    <span class="value">₹${service.price}</span>
                </div>
            </div>
            <button class="btn-book" onclick="bookService('${service._id}')">Book Now</button>
        `;
        container.appendChild(card);
    });
}

// Get Service Icon
function getServiceIcon(type) {
    const icons = {
        'Sports': '🎾',
        'Healthcare': '🏥',
        'Consulting': '💼',
        'Home Services': '🏠',
        'Other': '📋'
    };
    return icons[type] || '📋';
}

// Book Service
function bookService(serviceId) {
    localStorage.setItem('selectedServiceId', serviceId);
    window.location.href = 'booking.html';
}

// Show Error
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 3000);
}