// User Confirmation JavaScript
const API_BASE_URL = 'http://localhost:5001/api';
document.addEventListener('DOMContentLoaded', () => {
    const confirmationData = JSON.parse(localStorage.getItem('bookingConfirmation'));
    
    if (!confirmationData) {
        window.location.href = 'index.html';
        return;
    }
    
    displayConfirmation(confirmationData);
});

// Display Confirmation
function displayConfirmation(data) {
    document.getElementById('bookingId').textContent = data.bookingId;
    document.getElementById('uniqueKey').textContent = data.uniqueKey || 'N/A';
    document.getElementById('serviceName').textContent = data.serviceName;
    document.getElementById('bookingDate').textContent = new Date(data.date).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('bookingTime').textContent = data.time;
    document.getElementById('customerName').textContent = data.customerName;
    document.getElementById('customerEmail').textContent = data.customerEmail;
    document.getElementById('amount').textContent = `₹${data.amount}`;
    document.getElementById('paymentStatus').textContent = data.paymentStatus;
}

// Book Another Appointment
function bookAnother() {
    localStorage.removeItem('bookingConfirmation');
    localStorage.removeItem('selectedServiceId');
    window.location.href = 'index.html';
}

// View My Bookings
function viewMyBookings() {
    window.location.href = 'my-bookings.html';
}

// Print Confirmation
function printConfirmation() {
    window.print();
}