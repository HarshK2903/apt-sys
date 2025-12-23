// User Booking JavaScript
const API_BASE_URL = 'http://localhost:5001/api';
let selectedService = null;
let selectedDate = null;
let selectedTime = null;

document.addEventListener('DOMContentLoaded', async () => {
    const serviceId = localStorage.getItem('selectedServiceId');
    if (!serviceId) {
        window.location.href = 'index.html';
        return;
    }
    
    await loadServiceDetails(serviceId);
    setupDatePicker();
});

// Load Service Details
async function loadServiceDetails(serviceId) {
    try {
        const response = await fetch(`${API_BASE_URL}/services/${serviceId}`);
        selectedService = await response.json();
        
        if (response.ok) {
            displayServiceInfo();
        } else {
            showError('Service not found');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        }
    } catch (error) {
        console.error('Error loading service:', error);
        showError('Failed to load service details');
    }
}

// Display Service Info
function displayServiceInfo() {
    document.getElementById('serviceName').textContent = selectedService.name;
    document.getElementById('serviceDuration').textContent = `${selectedService.duration} minutes`;
    document.getElementById('servicePrice').textContent = `₹${selectedService.price}`;
}

// Setup Date Picker
function setupDatePicker() {
    const dateInput = document.getElementById('bookingDate');
    const today = new Date();
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 60);
    
    dateInput.min = today.toISOString().split('T')[0];
    dateInput.max = maxDate.toISOString().split('T')[0];
    
    dateInput.addEventListener('change', async (e) => {
        selectedDate = e.target.value;
        await loadAvailableSlots();
    });
}

// Load Available Slots
async function loadAvailableSlots() {
    if (!selectedDate) return;
    
    const slotsContainer = document.getElementById('timeSlotsContainer');
    slotsContainer.innerHTML = '<p>Loading available slots...</p>';
    
    try {
        const response = await fetch(
            `${API_BASE_URL}/services/${selectedService._id}/slots?date=${selectedDate}`
        );
        const slots = await response.json();
        
        if (response.ok && slots.length > 0) {
            displayTimeSlots(slots);
        } else {
            slotsContainer.innerHTML = '<p class="no-slots">No available slots for this date.</p>';
        }
    } catch (error) {
        console.error('Error loading slots:', error);
        slotsContainer.innerHTML = '<p class="error">Failed to load time slots.</p>';
    }
}

// Display Time Slots
function displayTimeSlots(slots) {
    const container = document.getElementById('timeSlotsContainer');
    container.innerHTML = '';
    
    slots.forEach(slot => {
        const button = document.createElement('button');
        button.className = 'time-slot';
        button.textContent = slot.time;
        button.disabled = !slot.available;
        
        if (slot.available) {
            button.onclick = () => selectTimeSlot(slot.time, button);
        } else {
            button.classList.add('disabled');
        }
        
        container.appendChild(button);
    });
}

// Select Time Slot
function selectTimeSlot(time, buttonElement) {
    document.querySelectorAll('.time-slot').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    buttonElement.classList.add('selected');
    selectedTime = time;
    
    document.getElementById('bookingForm').style.display = 'block';
}

// Handle Booking Form Submit
document.getElementById('bookingForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedTime) {
        showError('Please select date and time');
        return;
    }
    
    const bookingData = {
        serviceId: selectedService._id,
        date: selectedDate,
        time: selectedTime,
        customerName: document.getElementById('customerName').value,
        customerEmail: document.getElementById('customerEmail').value,
        customerPhone: document.getElementById('customerPhone').value,
        notes: document.getElementById('notes').value
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookingData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            if (selectedService.advancePayment) {
                localStorage.setItem('pendingBooking', JSON.stringify(result));
                window.location.href = 'payment.html';
            } else {
                localStorage.setItem('bookingConfirmation', JSON.stringify(result));
                window.location.href = 'confirmation.html';
            }
        } else {
            showError(result.message || 'Booking failed');
        }
    } catch (error) {
        console.error('Error creating booking:', error);
        showError('Network error. Please try again.');
    }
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