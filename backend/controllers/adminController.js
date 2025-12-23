// controllers/adminController.js
const Admin = require('../models/Admin');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const jwt = require('jsonwebtoken');

// Admin Login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Find admin
        const admin = await Admin.findOne({ email });
        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check password
        const isMatch = await admin.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if active
        if (!admin.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: admin._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            token,
            name: admin.name,
            email: admin.email
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Dashboard Stats
exports.getStats = async (req, res) => {
    try {
        const totalUsers = await Booking.distinct('customerEmail').countDocuments();
        const totalProviders = 1; // Can be dynamic based on your provider model
        const totalAppointments = await Booking.countDocuments();
        const activeServices = await Service.countDocuments({ isPublished: true, isActive: true });

        res.json({
            success: true,
            totalUsers,
            totalProviders,
            totalAppointments,
            activeServices
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Services
exports.getAllServices = async (req, res) => {
    try {
        const services = await Service.find().sort({ createdAt: -1 });
        res.json(services);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Create Service
exports.createService = async (req, res) => {
    try {
        const service = new Service(req.body);
        await service.save();
        
        res.status(201).json({
            success: true,
            data: service
        });
    } catch (error) {
        res.status(400).json({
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
        
        res.json(service);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Service
exports.updateService = async (req, res) => {
    try {
        const service = await Service.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        
        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }
        
        res.json({
            success: true,
            data: service
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Service
exports.deleteService = async (req, res) => {
    try {
        const service = await Service.findByIdAndDelete(req.params.id);
        
        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Service deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Toggle Publish Status
exports.togglePublish = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        
        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }
        
        service.isPublished = req.body.isPublished;
        await service.save();
        
        res.json({
            success: true,
            data: service
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Toggle Availability
exports.toggleAvailability = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        
        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }
        
        service.isActive = req.body.isActive;
        await service.save();
        
        res.json({
            success: true,
            data: service
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Bookings
exports.getAllBookings = async (req, res) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit) : 0;
        const bookings = await Booking.find()
            .populate('serviceId', 'name')
            .sort({ createdAt: -1 })
            .limit(limit);
        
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
            .populate('serviceId', 'name');
        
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

// Confirm Booking
exports.confirmBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
        
        booking.status = 'Confirmed';
        await booking.save();
        
        res.json({
            success: true,
            data: booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// Cancel Booking (Admin)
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
        booking.cancellationReason = req.body.reason || 'Cancelled by admin';
        
        // If payment was made, mark as refunded
        if (wasRefunded) {
            booking.paymentStatus = 'Refunded';
        }
        
        await booking.save();
        
        res.json({
            success: true,
            message: wasRefunded 
                ? 'Booking cancelled successfully. Payment will be refunded to customer.' 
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
// Get Reports
exports.getReports = async (req, res) => {
    try {
        const totalBookings = await Booking.countDocuments();
        const completedBookings = await Booking.countDocuments({ status: 'Completed' });
        const cancelledBookings = await Booking.countDocuments({ status: 'Cancelled' });
        
        const revenueResult = await Booking.aggregate([
            { $match: { paymentStatus: 'Paid' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;
        
        // Service-wise breakdown
        const serviceBreakdown = await Booking.aggregate([
            {
                $group: {
                    _id: '$serviceName',
                    totalBookings: { $sum: 1 },
                    completedBookings: {
                        $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] }
                    },
                    revenue: {
                        $sum: { $cond: [{ $eq: ['$paymentStatus', 'Paid'] }, '$amount', 0] }
                    }
                }
            },
            { $sort: { totalBookings: -1 } }
        ]);
        
        const formattedServiceBreakdown = serviceBreakdown.map(item => ({
            serviceName: item._id,
            totalBookings: item.totalBookings,
            completedBookings: item.completedBookings,
            revenue: item.revenue
        }));
        
        // Peak hours
        const peakHours = await Booking.aggregate([
            {
                $group: {
                    _id: '$time',
                    bookingCount: { $sum: 1 }
                }
            },
            { $sort: { bookingCount: -1 } },
            { $limit: 10 }
        ]);
        
        const formattedPeakHours = peakHours.map(item => ({
            timeSlot: item._id,
            bookingCount: item.bookingCount
        }));
        
        // Provider utilization (mock data - can be enhanced)
        const providerUtilization = [{
            providerName: 'Main Provider',
            totalBookings: totalBookings,
            bookedSlots: totalBookings,
            availableSlots: totalBookings + 100
        }];
        
        res.json({
            success: true,
            totalBookings,
            completedBookings,
            cancelledBookings,
            totalRevenue,
            serviceBreakdown: formattedServiceBreakdown,
            peakHours: formattedPeakHours,
            providerUtilization
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};