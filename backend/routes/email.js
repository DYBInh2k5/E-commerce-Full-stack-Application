const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// Public routes
router.post('/password-reset', emailController.sendPasswordReset);

// Protected routes
router.post('/welcome', auth, emailController.sendWelcomeEmail);

// Admin routes
router.post('/order-confirmation', adminAuth, emailController.sendOrderConfirmation);
router.post('/order-shipped', adminAuth, emailController.sendOrderShipped);
router.post('/order-delivered', adminAuth, emailController.sendOrderDelivered);
router.post('/promotional', adminAuth, emailController.sendPromotionalEmail);
router.post('/review-reminders', adminAuth, emailController.sendReviewReminders);
router.post('/test', adminAuth, emailController.testEmailConfig);

// Get email statistics (Admin only)
router.get('/stats', adminAuth, emailController.getEmailStats);
router.get('/verify', adminAuth, emailController.verifyEmailService);

module.exports = router;
