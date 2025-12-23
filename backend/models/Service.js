// models/Service.js
const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        required: true,
        enum: ['Sports', 'Healthcare', 'Consulting', 'Home Services', 'Other']
    },
    duration: {
        type: Number,
        required: true,
        min: 15
    },
    maxCapacity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    description: {
        type: String,
        default: ''
    },
    advancePayment: {
        type: Boolean,
        default: false
    },
    manualConfirmation: {
        type: Boolean,
        default: false
    },
    isPublished: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    },
    workingHours: {
        start: {
            type: String,
            default: '09:00'
        },
        end: {
            type: String,
            default: '18:00'
        }
    },
    workingDays: {
        type: [Number],
        default: [1, 2, 3, 4, 5] // Monday to Friday (0 = Sunday)
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);