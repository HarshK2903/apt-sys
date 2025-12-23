// routes/serviceRoutes.js
const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');

// Public routes (no authentication required for users)
router.get('/', serviceController.getPublishedServices);
router.get('/:id', serviceController.getServiceById);
router.get('/:id/slots', serviceController.getAvailableSlots);

module.exports = router;