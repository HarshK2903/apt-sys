// controllers/bookingController.js
const Booking = require('../models/Booking');
const Service = require('../models/Service');

// Create Booking
exports.createBooking = async (req, res) => {
    try {
        const { serviceId, date, time, customerName, customerEmail, customerPhone, notes } = req.body;
        
        // Validate required fields
        if (!serviceId || !date || !time || !customerName || !customerEmail || !customerPhone) {
            return res.status(400).json({
                success: false,
                message: 'All required fields must be provided'
            });
        }
        
        // Get service details
        const service = await Service.findById(serviceId);
        
        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }
        
        if (!service.isPublished || !service.isActive) {
            return res.status(400).json({
                success: false,
                message: 'Service is not available for booking'
            });
        }
        
        // Check if slot is still available
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        
        const existingBookingsCount = await Booking.countDocuments({
            serviceId,
            date: { $gte: startOfDay, $lte: endOfDay },
            time,
            status: { $in: ['Pending', 'Confirmed'] }
        });
        
        if (existingBookingsCount >= service.maxCapacity) {
            return res.status(400).json({
                success: false,
                message: 'This time slot is no longer available'
            });
        }
        
        // Create booking
        const booking = new Booking({
            serviceId,
            serviceName: service.name,
            date: new Date(date),
            time,
            customerName,
            customerEmail,
            customerPhone,
            notes,
            amount: service.price,
            status: service.manualConfirmation ? 'Pending' : 'Confirmed',
            paymentStatus: service.advancePayment ? 'Unpaid' : 'Paid'
        });
        
        await booking.save();
        
        res.status(201).json({
            success: true,
            _id: booking._id,
            bookingId: booking.bookingId,
            uniqueKey: booking.uniqueKey,
            serviceName: booking.serviceName,
            date: booking.date,
            time: booking.time,
            customerName: booking.customerName,
            customerEmail: booking.customerEmail,
            amount: booking.amount,
            status: booking.status,
            paymentStatus: booking.paymentStatus
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Search Bookings
exports.searchBookings = async (req, res) => {
    try {
        const { email, bookingId } = req.query;
        
        if (!email && !bookingId) {
            return res.status(400).json({
                success: false,
                message: 'Email or booking ID is required'
            });
        }
        
        let query = {};
        
        if (bookingId) {
            query.bookingId = bookingId;
        } else if (email) {
            query.customerEmail = email.toLowerCase();
        }
        
        const bookings = await Booking.find(query)
            .populate('serviceId', 'name')
            .sort({ date: -1 });
        
        res.json(bookings);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Booking By ID
exports.getBookingById = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('serviceId', 'name duration price');
        
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
        
        res.json(booking);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Cancel Booking (User)
exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
        
        if (booking.status === 'Cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Booking is already cancelled'
            });
        }
        
        if (booking.status === 'Completed') {
            return res.status(400).json({
                success: false,
                message: 'Cannot cancel completed booking'
            });
        }
        
        // Check if payment was made and process refund
        const wasRefunded = booking.paymentStatus === 'Paid';
        
        booking.status = 'Cancelled';
        booking.cancellationReason = req.body.reason || 'Cancelled by user';
        
        // If payment was made, mark as refunded
        if (wasRefunded) {
            booking.paymentStatus = 'Refunded';
        }
        
        await booking.save();
        
        res.json({
            success: true,
            message: wasRefunded 
                ? 'Booking cancelled successfully. Payment will be refunded.' 
                : 'Booking cancelled successfully',
            refunded: wasRefunded,
            data: booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Reschedule Booking
exports.rescheduleBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const { date, time } = req.body;
        
        // Validate required fields
        if (!date || !time) {
            return res.status(400).json({
                success: false,
                message: 'Date and time are required'
            });
        }
        
        // Find the booking
        const booking = await Booking.findById(id);
        
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
        
        // Check if booking can be rescheduled
        if (booking.status === 'Cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Cannot reschedule a cancelled booking'
            });
        }
        
        if (booking.status === 'Completed') {
            return res.status(400).json({
                success: false,
                message: 'Cannot reschedule a completed booking'
            });
        }
        
        // Get service details to check availability
        const service = await Service.findById(booking.serviceId);
        
        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }
        
        // Check if new slot is available
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        
        const existingBookingsCount = await Booking.countDocuments({
            serviceId: booking.serviceId,
            date: { $gte: startOfDay, $lte: endOfDay },
            time,
            status: { $in: ['Pending', 'Confirmed'] },
            _id: { $ne: booking._id } // Exclude current booking
        });
        
        if (existingBookingsCount >= service.maxCapacity) {
            return res.status(400).json({
                success: false,
                message: 'Selected time slot is not available'
            });
        }
        
        // Update booking
        booking.date = new Date(date);
        booking.time = time;
        
        await booking.save();
        
        res.json({
            success: true,
            message: 'Booking rescheduled successfully',
            data: booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};