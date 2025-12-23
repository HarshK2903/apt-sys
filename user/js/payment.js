// User Payment JavaScript
const API_BASE_URL = 'http://localhost:5001/api';
const PAYMENT_TIMEOUT = 90; // 90 seconds

let paymentTimer = PAYMENT_TIMEOUT;
let timerInterval = null;
let bookingData = null;

document.addEventListener('DOMContentLoaded', () => {
    bookingData = JSON.parse(localStorage.getItem('pendingBooking'));
    
    if (!bookingData) {
        window.location.href = 'index.html';
        return;
    }
    
    displayPaymentInfo();
    startPaymentTimer();
    setupPaymentForm();
});

// Display Payment Info
function displayPaymentInfo() {
    document.getElementById('bookingId').textContent = bookingData.bookingId;
    document.getElementById('serviceName').textContent = bookingData.serviceName;
    document.getElementById('bookingDate').textContent = new Date(bookingData.date).toLocaleDateString();
    document.getElementById('bookingTime').textContent = bookingData.time;
    document.getElementById('paymentAmount').textContent = `₹${bookingData.amount}`;
}

// Start Payment Timer
function startPaymentTimer() {
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        paymentTimer--;
        updateTimerDisplay();
        
        if (paymentTimer <= 0) {
            handlePaymentTimeout();
        }
    }, 1000);
}

// Update Timer Display
function updateTimerDisplay() {
    const minutes = Math.floor(paymentTimer / 60);
    const seconds = paymentTimer % 60;
    const timerElement = document.getElementById('paymentTimer');
    
    timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    if (paymentTimer <= 30) {
        timerElement.classList.add('warning');
    }
}

// Handle Payment Timeout
function handlePaymentTimeout() {
    clearInterval(timerInterval);
    showError('Payment timeout. Redirecting to booking page...');
    
    setTimeout(async () => {
        // Cancel the booking
        await cancelBooking();
        localStorage.removeItem('pendingBooking');
        window.location.href = 'booking.html';
    }, 2000);
}

// Cancel Booking
async function cancelBooking() {
    try {
        await fetch(`${API_BASE_URL}/bookings/${bookingData._id}/cancel`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ reason: 'Payment timeout' })
        });
    } catch (error) {
        console.error('Error cancelling booking:', error);
    }
}

// Setup Payment Form
function setupPaymentForm() {
    document.getElementById('paymentForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const paymentData = {
            bookingId: bookingData._id,
            cardNumber: document.getElementById('cardNumber').value,
            cardName: document.getElementById('cardName').value,
            expiryDate: document.getElementById('expiryDate').value,
            cvv: document.getElementById('cvv').value
        };
        
        // Show processing
        const submitBtn = document.getElementById('submitPayment');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Processing...';
        
        try {
            const response = await fetch(`${API_BASE_URL}/payments/process`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(paymentData)
            });
            
            const result = await response.json();
            
            if (response.ok && result.success) {
                clearInterval(timerInterval);
                
                // Store confirmation data
                localStorage.setItem('bookingConfirmation', JSON.stringify(result.booking));
                localStorage.removeItem('pendingBooking');
                
                window.location.href = 'confirmation.html';
            } else {
                showError(result.message || 'Payment failed. Please try again.');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Complete Payment';
            }
        } catch (error) {
            console.error('Error processing payment:', error);
            showError('Network error. Please try again.');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Complete Payment';
        }
    });
}

// Cancel Payment
function cancelPayment() {
    if (confirm('Are you sure you want to cancel the payment? Your booking will be cancelled.')) {
        clearInterval(timerInterval);
        cancelBooking();
        localStorage.removeItem('pendingBooking');
        window.location.href = 'index.html';
    }
}

// Format Card Number
document.getElementById('cardNumber').addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s/g, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    e.target.value = formattedValue;
});

// Format Expiry Date
document.getElementById('expiryDate').addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    e.target.value = value;
});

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