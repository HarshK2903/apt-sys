// User My Bookings JavaScript
const API_BASE_URL = 'http://localhost:5001/api';
document.addEventListener('DOMContentLoaded', () => {
    setupSearch();
});

// Setup Search
function setupSearch() {
    document.getElementById('searchForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('searchEmail').value;
        const bookingId = document.getElementById('searchBookingId').value;
        
        if (!email && !bookingId) {
            showError('Please enter either email or booking ID');
            return;
        }
        
        await searchBookings(email, bookingId);
    });
}

// Search Bookings
async function searchBookings(email, bookingId) {
    const resultsContainer = document.getElementById('bookingsResults');
    resultsContainer.innerHTML = '<p class="loading">Searching...</p>';
    
    try {
        let url = `${API_BASE_URL}/bookings/search?`;
        if (email) url += `email=${encodeURIComponent(email)}`;
        if (bookingId) url += `&bookingId=${encodeURIComponent(bookingId)}`;
        
        const response = await fetch(url);
        const bookings = await response.json();
        
        if (response.ok && bookings.length > 0) {
            displayBookings(bookings);
        } else {
            resultsContainer.innerHTML = '<p class="no-bookings">No bookings found matching your search.</p>';
        }
    } catch (error) {
        console.error('Error searching bookings:', error);
        resultsContainer.innerHTML = '<p class="error">Failed to search bookings. Please try again.</p>';
    }
}

// Display Bookings
function displayBookings(bookings) {
    const container = document.getElementById('bookingsResults');
    container.innerHTML = '';
    
    bookings.forEach(booking => {
        const card = document.createElement('div');
        card.className = 'booking-card';
        
        const statusClass = booking.status.toLowerCase();
        const canReschedule = booking.status === 'Confirmed' || booking.status === 'Pending';
        
        card.innerHTML = `
            <div class="booking-header">
                <div>
                    <h3>${booking.serviceName}</h3>
                    <span class="booking-id">#${booking.bookingId}</span>
                </div>
                <span class="status-badge status-${statusClass}">${booking.status}</span>
            </div>
            <div class="booking-details">
                <div class="detail-row">
                    <span class="label">Date:</span>
                    <span class="value">${new Date(booking.date).toLocaleDateString()}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Time:</span>
                    <span class="value">${booking.time}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Customer:</span>
                    <span class="value">${booking.customerName}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Amount:</span>
                    <span class="value">₹${booking.amount}</span>
                </div>
                ${booking.uniqueKey ? `
                <div class="detail-row">
                    <span class="label">Unique Key:</span>
                    <span class="value unique-key">${booking.uniqueKey}</span>
                </div>
                ` : ''}
            </div>
            <div class="booking-actions">
                ${canReschedule ? `<button class="btn-secondary" onclick="rescheduleBooking('${booking._id}')">Reschedule</button>` : ''}
                ${canReschedule ? `<button class="btn-danger" onclick="cancelUserBooking('${booking._id}')">Cancel</button>` : ''}
            </div>
        `;
        
        container.appendChild(card);
    });
}

// Reschedule Booking
async function rescheduleBooking(bookingId) {
    try {
        const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`);
        const booking = await response.json();
        
        if (response.ok) {
            localStorage.setItem('rescheduleBooking', JSON.stringify(booking));
            window.location.href = 'reschedule.html';
        }
    } catch (error) {
        console.error('Error loading booking:', error);
        showError('Failed to load booking details');
    }
}

// Cancel User Booking
async function cancelUserBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/cancel`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ reason: 'Cancelled by user' })
        });
        
        if (response.ok) {
            showSuccess('Booking cancelled successfully');
            // Refresh the search
            const email = document.getElementById('searchEmail').value;
            const bookingId = document.getElementById('searchBookingId').value;
            await searchBookings(email, bookingId);
        } else {
            showError('Failed to cancel booking');
        }
    } catch (error) {
        console.error('Error cancelling booking:', error);
        showError('Network error. Please try again.');
    }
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

// Show Success
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}