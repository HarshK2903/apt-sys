// controllers/paymentController.js
const Booking = require('../models/Booking');

// Process Payment
exports.processPayment = async (req, res) => {
    try {
        const { bookingId, cardNumber, cardName, expiryDate, cvv } = req.body;
        
        // Validate required fields
        if (!bookingId || !cardNumber || !cardName || !expiryDate || !cvv) {
            return res.status(400).json({
                success: false,
                message: 'All payment details are required'
            });
        }
        
        // Find booking
        const booking = await Booking.findById(bookingId);
        
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
        
        if (booking.paymentStatus === 'Paid') {
            return res.status(400).json({
                success: false,
                message: 'Payment already completed for this booking'
            });
        }
        
        // Simulate payment processing
        // In production, integrate with actual payment gateway (Razorpay, Stripe, etc.)
        
        // Basic card number validation (Luhn algorithm can be added)
        const cleanCardNumber = cardNumber.replace(/\s/g, '');
        if (cleanCardNumber.length < 13 || cleanCardNumber.length > 19) {
            return res.status(400).json({
                success: false,
                message: 'Invalid card number'
            });
        }
        
        // Simulate payment delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Simulate 95% success rate
        const paymentSuccess = Math.random() > 0.05;
        
        if (!paymentSuccess) {
            return res.status(400).json({
                success: false,
                message: 'Payment failed. Please try again or use a different card.'
            });
        }
        
        // Update booking
        booking.paymentStatus = 'Paid';
        booking.status = 'Confirmed';
        await booking.save();
        
        res.json({
            success: true,
            message: 'Payment processed successfully',
            booking: {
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
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};