// Admin Dashboard JavaScript
// Note: API_BASE_URL and getAuthHeaders are in config.js

document.addEventListener('DOMContentLoaded', async () => {
    console.log('Dashboard loading...');
    
    const adminName = localStorage.getItem('adminName');
    if (adminName) {
        document.getElementById('adminName').textContent = adminName;
    }
    
    await loadDashboardStats();
    await loadRecentBookings();
});

// Load Dashboard Statistics
async function loadDashboardStats() {
    console.log('Loading dashboard stats...');
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/stats`, {
            headers: getAuthHeaders()
        });
        
        console.log('Stats response status:', response.status);
        
        const stats = await response.json();
        console.log('Stats data:', stats);
        
        if (response.ok) {
            document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
            document.getElementById('totalProviders').textContent = stats.totalProviders || 0;
            document.getElementById('totalAppointments').textContent = stats.totalAppointments || 0;
            document.getElementById('activeServices').textContent = stats.activeServices || 0;
            console.log('Dashboard stats loaded successfully');
        } else {
            console.error('Failed to load stats:', stats);
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load Recent Bookings
async function loadRecentBookings() {
    console.log('Loading recent bookings...');
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/bookings?limit=5`, {
            headers: getAuthHeaders()
        });
        
        console.log('Recent bookings response status:', response.status);
        
        const bookings = await response.json();
        console.log('Recent bookings data:', bookings);
        
        if (response.ok && bookings.length > 0) {
            const tbody = document.getElementById('recentBookingsBody');
            tbody.innerHTML = '';
            
            bookings.forEach(booking => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${booking.bookingId}</td>
                    <td>${booking.customerName}</td>
                    <td>${booking.serviceName}</td>
                    <td>${new Date(booking.date).toLocaleDateString()}</td>
                    <td>${booking.time}</td>
                    <td><span class="status-badge status-${booking.status.toLowerCase()}">${booking.status}</span></td>
                `;
                tbody.appendChild(row);
            });
            console.log('Recent bookings loaded successfully');
        } else if (response.ok && bookings.length === 0) {
            const tbody = document.getElementById('recentBookingsBody');
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No bookings yet</td></tr>';
        } else {
            console.error('Failed to load bookings:', bookings);
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

// Navigation
function navigateTo(page) {
    window.location.href = page;
}