// User Reschedule JavaScript
const API_BASE_URL = 'http://localhost:5001/api';
let bookingData = null;
let selectedDate = null;
let selectedTime = null;

document.addEventListener('DOMContentLoaded', async () => {
    bookingData = JSON.parse(localStorage.getItem('rescheduleBooking'));
    
    if (!bookingData) {
        window.location.href = 'my-bookings.html';
        return;
    }
    
    displayCurrentBooking();
    setupDatePicker();
});

// Display Current Booking
function displayCurrentBooking() {
    document.getElementById('bookingId').textContent = bookingData.bookingId;
    document.getElementById('serviceName').textContent = bookingData.serviceName;
    document.getElementById('currentDate').textContent = new Date(bookingData.date).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('currentTime').textContent = bookingData.time;
    document.getElementById('customerName').textContent = bookingData.customerName;
}

// Setup Date Picker
function setupDatePicker() {
    const dateInput = document.getElementById('newDate');
    const today = new Date();
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 60);
    
    dateInput.min = today.toISOString().split('T')[0];
    dateInput.max = maxDate.toISOString().split('T')[0];
    
    dateInput.addEventListener('change', async (e) => {
        selectedDate = e.target.value;
        selectedTime = null; // Reset selected time
        document.getElementById('confirmSection').style.display = 'none';
        await loadAvailableSlots();
    });
}

// Load Available Slots
async function loadAvailableSlots() {
    if (!selectedDate) return;
    
    const slotsContainer = document.getElementById('timeSlotsContainer');
    slotsContainer.innerHTML = '<p class="loading">Loading available slots...</p>';
    
    try {
        const response = await fetch(
            `${API_BASE_URL}/services/${bookingData.serviceId._id || bookingData.serviceId}/slots?date=${selectedDate}`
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
        showError('Failed to load available time slots');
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
        
        // Highlight current time slot
        if (slot.time === bookingData.time && 
            selectedDate === new Date(bookingData.date).toISOString().split('T')[0]) {
            button.style.backgroundColor = '#fef3c7';
            button.style.borderColor = '#f59e0b';
            button.innerHTML = `${slot.time} <br><small>(Current)</small>`;
        }
        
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
    // Remove selection from all buttons
    document.querySelectorAll('.time-slot').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    // Add selection to clicked button
    buttonElement.classList.add('selected');
    selectedTime = time;
    
    // Show confirmation section
    document.getElementById('confirmNewDate').textContent = new Date(selectedDate).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('confirmNewTime').textContent = time;
    document.getElementById('confirmSection').style.display = 'block';
    
    // Scroll to confirmation section
    document.getElementById('confirmSection').scrollIntoView({ behavior: 'smooth' });
}

// Confirm Reschedule
async function confirmReschedule() {
    if (!selectedDate || !selectedTime) {
        showError('Please select date and time');
        return;
    }
    
    // Check if user selected the same date and time
    const currentDate = new Date(bookingData.date).toISOString().split('T')[0];
    if (selectedDate === currentDate && selectedTime === bookingData.time) {
        showError('Please select a different date or time');
        return;
    }
    
    const confirmBtn = document.getElementById('confirmBtn');
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Rescheduling...';
    
    try {
        const response = await fetch(`${API_BASE_URL}/bookings/${bookingData._id}/reschedule`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                date: selectedDate,
                time: selectedTime
            })
        });
        
        const result = await response.json();
        
        if (response.ok && result.success) {
            showSuccess('Booking rescheduled successfully!');
            localStorage.removeItem('rescheduleBooking');
            
            // Redirect to my bookings after 2 seconds
            setTimeout(() => {
                window.location.href = 'my-bookings.html';
            }, 2000);
        } else {
            showError(result.message || 'Failed to reschedule booking');
            confirmBtn.disabled = false;
            confirmBtn.textContent = 'Confirm Rescheduling';
        }
    } catch (error) {
        console.error('Error rescheduling booking:', error);
        showError('Network error. Please try again.');
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Confirm Rescheduling';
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