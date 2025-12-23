const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

// Public routes (no authentication required for users)
router.post('/', bookingController.createBooking);
router.get('/search', bookingController.searchBookings);
router.get('/:id', bookingController.getBookingById);
router.patch('/:id/cancel', bookingController.cancelBooking);
router.patch('/:id/reschedule', bookingController.rescheduleBooking); // ADD THIS LINE

module.exports = router;