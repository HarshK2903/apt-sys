// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');

// Public routes
router.post('/login', adminController.login);

// Protected routes
router.get('/stats', authMiddleware, adminController.getStats);
router.get('/services', authMiddleware, adminController.getAllServices);
router.post('/services', authMiddleware, adminController.createService);
router.get('/services/:id', authMiddleware, adminController.getServiceById);
router.put('/services/:id', authMiddleware, adminController.updateService);
router.delete('/services/:id', authMiddleware, adminController.deleteService);
router.patch('/services/:id/publish', authMiddleware, adminController.togglePublish);
router.patch('/services/:id/availability', authMiddleware, adminController.toggleAvailability);

router.get('/bookings', authMiddleware, adminController.getAllBookings);
router.get('/bookings/:id', authMiddleware, adminController.getBookingById);
router.patch('/bookings/:id/confirm', authMiddleware, adminController.confirmBooking);
router.patch('/bookings/:id/cancel', authMiddleware, adminController.cancelBooking);

router.get('/reports', authMiddleware, adminController.getReports);

module.exports = router;