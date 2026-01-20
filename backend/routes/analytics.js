const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const analyticsController = require('../controllers/analyticsController');

// Get dashboard analytics (Admin only)
router.get('/dashboard', adminAuth, analyticsController.getDashboardAnalytics);

// Export analytics data (Admin only)
router.get('/export/:type', adminAuth, analyticsController.exportAnalytics);

module.exports = router;
