// models/Booking.js
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    bookingId: {
        type: String,
        unique: true,
        required: true
    },
    uniqueKey: {
        type: String,
        unique: true,
        required: true
    },
    serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service',
        required: true
    },
    serviceName: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    customerName: {
        type: String,
        required: true
    },
    customerEmail: {
        type: String,
        required: true,
        lowercase: true
    },
    customerPhone: {
        type: String,
        required: true
    },
    notes: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
        default: 'Pending'
    },
    paymentStatus: {
        type: String,
        enum: ['Paid', 'Unpaid', 'Refunded'],
        default: 'Unpaid'
    },
    amount: {
        type: Number,
        required: true
    },
    cancellationReason: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

// Generate booking ID and unique key BEFORE validation
bookingSchema.pre('validate', async function(next) {
    try {
        // Only generate if this is a new document and fields are not set
        if (this.isNew) {
            if (!this.bookingId) {
                const count = await mongoose.model('Booking').countDocuments();
                this.bookingId = `BK${String(count + 1).padStart(6, '0')}`;
                console.log('Generated bookingId:', this.bookingId);
            }
            
            if (!this.uniqueKey) {
                // Generate a more unique key using timestamp + random string
                const timestamp = Date.now().toString(36).toUpperCase();
                const random = Math.random().toString(36).substring(2, 8).toUpperCase();
                this.uniqueKey = `UK${timestamp}${random}`;
                console.log('Generated uniqueKey:', this.uniqueKey);
            }
        }
        next();
    } catch (error) {
        console.error('Error in pre-validate hook:', error);
        next(error);
    }
});

module.exports = mongoose.model('Booking', bookingSchema);