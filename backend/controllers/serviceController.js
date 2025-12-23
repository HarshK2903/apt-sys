// controllers/serviceController.js
const Service = require('../models/Service');
const Booking = require('../models/Booking');

// Get Published Services (for users)
exports.getPublishedServices = async (req, res) => {
    try {
        const services = await Service.find({
            isPublished: true,
            isActive: true
        }).sort({ createdAt: -1 });
        
        res.json(services);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Service By ID
exports.getServiceById = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        
        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }
        
        if (!service.isPublished || !service.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Service is not available'
            });
        }
        
        res.json(service);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Available Slots
exports.getAvailableSlots = async (req, res) => {
    try {
        const { id } = req.params;
        const { date } = req.query;
        
        if (!date) {
            return res.status(400).json({
                success: false,
                message: 'Date is required'
            });
        }
        
        const service = await Service.findById(id);
        
        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }
        
        if (!service.isPublished || !service.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Service is not available'
            });
        }
        
        // Check if date is a working day
        const requestDate = new Date(date);
        const dayOfWeek = requestDate.getDay();
        
        if (!service.workingDays.includes(dayOfWeek)) {
            return res.json([]);
        }
        
        // Generate time slots
        const slots = generateTimeSlots(
            service.workingHours.start,
            service.workingHours.end,
            service.duration
        );
        
        // Get existing bookings for the date
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        
        const existingBookings = await Booking.find({
            serviceId: id,
            date: { $gte: startOfDay, $lte: endOfDay },
            status: { $in: ['Pending', 'Confirmed'] }
        });
        
        // Count bookings per time slot
        const bookingCounts = {};
        existingBookings.forEach(booking => {
            bookingCounts[booking.time] = (bookingCounts[booking.time] || 0) + 1;
        });
        
        // Mark slots as available or not based on capacity
        const availableSlots = slots.map(slot => ({
            time: slot,
            available: (bookingCounts[slot] || 0) < service.maxCapacity
        }));
        
        res.json(availableSlots);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Helper function to generate time slots
function generateTimeSlots(startTime, endTime, duration) {
    const slots = [];
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    let currentTime = startHour * 60 + startMinute;
    const endTimeMinutes = endHour * 60 + endMinute;
    
    while (currentTime + duration <= endTimeMinutes) {
        const hours = Math.floor(currentTime / 60);
        const minutes = currentTime % 60;
        const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
        slots.push(timeString);
        currentTime += duration;
    }
    
    return slots;
}