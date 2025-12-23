// Admin Authentication JavaScript
// Note: API_BASE_URL and getAuthHeaders are now in config.js

// Check if admin is already logged in on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
});

// Login Form Handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('error');
        
        console.log('Attempting login with:', email);
        
        try {
            const response = await fetch(`${API_BASE_URL}/admin/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            console.log('Login response status:', response.status);
            
            const data = await response.json();
            console.log('Login response data:', data);
            
            if (response.ok) {
                localStorage.setItem('adminToken', data.token);
                localStorage.setItem('adminName', data.name);
                console.log('Login successful, redirecting...');
                window.location.href = 'dashboard.html';
            } else {
                errorDiv.textContent = data.message || 'Login failed';
                errorDiv.style.display = 'block';
                console.error('Login failed:', data.message);
            }
        } catch (error) {
            console.error('Login error:', error);
            errorDiv.textContent = 'Network error. Please try again.';
            errorDiv.style.display = 'block';
        }
    });
}