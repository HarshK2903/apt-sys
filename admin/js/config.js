// Shared Configuration for Admin Panel
const API_BASE_URL = 'http://localhost:5001/api';

// Get Auth Headers
function getAuthHeaders() {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
    };
}

// Logout Function
function logout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminName');
    window.location.href = 'login.html';
}

// Check if admin is already logged in (for protected pages)
function checkAuth() {
    const token = localStorage.getItem('adminToken');
    if (!token && !window.location.pathname.includes('login.html')) {
        window.location.href = 'login.html';
    } else if (token && window.location.pathname.includes('login.html')) {
        window.location.href = 'dashboard.html';
    }
}