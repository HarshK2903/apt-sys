// Admin Bookings Management JavaScript
// Note: API_BASE_URL and getAuthHeaders are in config.js

let allBookings = [];

document.addEventListener('DOMContentLoaded', async () => {
    console.log('Bookings page loading...');
    
    const adminName = localStorage.getItem('adminName');
    if (adminName) {
        document.getElementById('adminName').textContent = adminName;
    }
    
    await loadBookings();
    setupFilters();
});

// Load All Bookings
async function loadBookings() {
    console.log('Loading all bookings...');
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/bookings`, {
            headers: getAuthHeaders()
        });
        
        console.log('Bookings response status:', response.status);
        
        const bookings = await response.json();
        console.log('Bookings data:', bookings);
        
        if (response.ok) {
            allBookings = bookings;
            displayBookings(bookings);
            console.log('Bookings loaded successfully');
        } else {
            console.error('Failed to load bookings:', bookings);
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
        const tbody = document.getElementById('bookingsTableBody');
        tbody.innerHTML = '<tr><td colspan="8" class="no-data">Error loading bookings. Please refresh.</td></tr>';
    }
}

// Display Bookings
function displayBookings(bookings) {
    console.log('Displaying bookings:', bookings.length);
    
    const tbody = document.getElementById('bookingsTableBody');
    tbody.innerHTML = '';
    
    if (bookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="no-data">No bookings found</td></tr>';
        return;
    }
    
    bookings.forEach(booking => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${booking.bookingId}</td>
            <td>${booking.customerName}</td>
            <td>${booking.customerEmail}</td>
            <td>${booking.serviceName}</td>
            <td>${new Date(booking.date).toLocaleDateString()}</td>
            <td>${booking.time}</td>
            <td><span class="status-badge status-${booking.status.toLowerCase()}">${booking.status}</span></td>
            <td>
                <button onclick="viewBookingDetails('${booking._id}')" class="btn-sm btn-primary">View</button>
                ${booking.status === 'Pending' ? `<button onclick="confirmBooking('${booking._id}')" class="btn-sm btn-success">Confirm</button>` : ''}
                ${booking.status === 'Confirmed' || booking.status === 'Pending' ? `<button onclick="cancelBooking('${booking._id}')" class="btn-sm btn-danger">Cancel</button>` : ''}
            </td>
        `;
        tbody.appendChild(row);
    });
    
    console.log('Bookings displayed successfully');
}

// Setup Filters
function setupFilters() {
    document.getElementById('statusFilter').addEventListener('change', filterBookings);
    document.getElementById('searchInput').addEventListener('input', filterBookings);
}

// Filter Bookings
function filterBookings() {
    const statusFilter = document.getElementById('statusFilter').value;
    const searchQuery = document.getElementById('searchInput').value.toLowerCase();
    
    let filteredBookings = allBookings;
    
    if (statusFilter !== 'all') {
        filteredBookings = filteredBookings.filter(b => b.status.toLowerCase() === statusFilter);
    }
    
    if (searchQuery) {
        filteredBookings = filteredBookings.filter(b => 
            b.bookingId.toLowerCase().includes(searchQuery) ||
            b.customerName.toLowerCase().includes(searchQuery) ||
            b.customerEmail.toLowerCase().includes(searchQuery) ||
            b.serviceName.toLowerCase().includes(searchQuery)
        );
    }
    
    displayBookings(filteredBookings);
}

// View Booking Details
async function viewBookingDetails(bookingId) {
    console.log('Viewing booking details:', bookingId);
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/bookings/${bookingId}`, {
            headers: getAuthHeaders()
        });
        
        const booking = await response.json();
        console.log('Booking details:', booking);
        
        if (response.ok) {
            showBookingModal(booking);
        }
    } catch (error) {
        console.error('Error loading booking details:', error);
    }
}

// Show Booking Modal
function showBookingModal(booking) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>Booking Details</h2>
            <div class="booking-details">
                <div class="detail-row">
                    <strong>Booking ID:</strong>
                    <span>${booking.bookingId}</span>
                </div>
                <div class="detail-row">
                    <strong>Customer Name:</strong>
                    <span>${booking.customerName}</span>
                </div>
                <div class="detail-row">
                    <strong>Email:</strong>
                    <span>${booking.customerEmail}</span>
                </div>
                <div class="detail-row">
                    <strong>Phone:</strong>
                    <span>${booking.customerPhone || 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <strong>Service:</strong>
                    <span>${booking.serviceName}</span>
                </div>
                <div class="detail-row">
                    <strong>Date:</strong>
                    <span>${new Date(booking.date).toLocaleDateString()}</span>
                </div>
                <div class="detail-row">
                    <strong>Time:</strong>
                    <span>${booking.time}</span>
                </div>
                <div class="detail-row">
                    <strong>Status:</strong>
                    <span class="status-badge status-${booking.status.toLowerCase()}">${booking.status}</span>
                </div>
                <div class="detail-row">
                    <strong>Payment Status:</strong>
                    <span>${booking.paymentStatus}</span>
                </div>
                <div class="detail-row">
                    <strong>Amount:</strong>
                    <span>₹${booking.amount}</span>
                </div>
                ${booking.uniqueKey ? `
                <div class="detail-row">
                    <strong>Unique Key:</strong>
                    <span style="font-family: monospace; background: #f0f0f0; padding: 2px 8px; border-radius: 4px;">${booking.uniqueKey}</span>
                </div>
                ` : ''}
                ${booking.notes ? `
                <div class="detail-row">
                    <strong>Notes:</strong>
                    <span>${booking.notes}</span>
                </div>
                ` : ''}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Confirm Booking
async function confirmBooking(bookingId) {
    if (!confirm('Confirm this booking?')) {
        return;
    }
    
    console.log('Confirming booking:', bookingId);
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/bookings/${bookingId}/confirm`, {
            method: 'PATCH',
            headers: getAuthHeaders()
        });
        
        console.log('Confirm response status:', response.status);
        
        if (response.ok) {
            await loadBookings();
            showNotification('Booking confirmed successfully!');
        } else {
            const error = await response.json();
            console.error('Failed to confirm:', error);
            showNotification('Failed to confirm booking', 'error');
        }
    } catch (error) {
        console.error('Error confirming booking:', error);
        showNotification('Error confirming booking', 'error');
    }
}

// Cancel Booking
async function cancelBooking(bookingId) {
    const reason = prompt('Enter cancellation reason:');
    if (!reason) {
        return;
    }
    
    console.log('Cancelling booking:', bookingId);
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/bookings/${bookingId}/cancel`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify({ reason })
        });
        
        console.log('Cancel response status:', response.status);
        
        if (response.ok) {
            await loadBookings();
            showNotification('Booking cancelled successfully!');
        } else {
            const error = await response.json();
            console.error('Failed to cancel:', error);
            showNotification('Failed to cancel booking', 'error');
        }
    } catch (error) {
        console.error('Error cancelling booking:', error);
        showNotification('Error cancelling booking', 'error');
    }
}

// Show Notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.backgroundColor = type === 'success' ? '#10b981' : '#ef4444';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}