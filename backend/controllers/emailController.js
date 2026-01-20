const emailService = require('../services/emailService');
const User = require('../models/User');
const Order = require('../models/Order');

// Send welcome email to new user
exports.sendWelcomeEmail = async (req, res) => {
  try {
    const { userId } = req.body;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await emailService.sendWelcomeEmail(user);
    
    res.json({ message: 'Welcome email sent successfully' });
  } catch (error) {
    console.error('Send welcome email error:', error);
    res.status(500).json({ message: 'Error sending welcome email' });
  }
};

// Send order confirmation email
exports.sendOrderConfirmation = async (req, res) => {
  try {
    const { orderId } = req.body;
    
    const order = await Order.findById(orderId).populate('user');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await emailService.sendOrderConfirmationEmail(order, order.user);
    
    res.json({ message: 'Order confirmation email sent successfully' });
  } catch (error) {
    console.error('Send order confirmation error:', error);
    res.status(500).json({ message: 'Error sending order confirmation email' });
  }
};

// Send order shipped email
exports.sendOrderShipped = async (req, res) => {
  try {
    const { orderId, trackingNumber, carrier, estimatedDelivery } = req.body;
    
    const order = await Order.findById(orderId).populate('user');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update order with shipping info
    order.trackingNumber = trackingNumber;
    order.carrier = carrier;
    order.estimatedDelivery = estimatedDelivery;
    order.status = 'shipped';
    await order.save();

    await emailService.sendOrderShippedEmail(order, order.user);
    
    res.json({ message: 'Order shipped email sent successfully' });
  } catch (error) {
    console.error('Send order shipped error:', error);
    res.status(500).json({ message: 'Error sending order shipped email' });
  }
};

// Send order delivered email
exports.sendOrderDelivered = async (req, res) => {
  try {
    const { orderId } = req.body;
    
    const order = await Order.findById(orderId).populate('user');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update order status
    order.status = 'delivered';
    order.deliveredAt = new Date();
    await order.save();

    await emailService.sendOrderDeliveredEmail(order, order.user);
    
    res.json({ message: 'Order delivered email sent successfully' });
  } catch (error) {
    console.error('Send order delivered error:', error);
    res.status(500).json({ message: 'Error sending order delivered email' });
  }
};

// Send password reset email
exports.sendPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists or not
      return res.json({ message: 'If an account exists, a reset email has been sent' });
    }

    // Generate reset token (you might want to use a more secure method)
    const resetToken = require('crypto').randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    await emailService.sendPasswordResetEmail(user, resetToken);
    
    res.json({ message: 'Password reset email sent successfully' });
  } catch (error) {
    console.error('Send password reset error:', error);
    res.status(500).json({ message: 'Error sending password reset email' });
  }
};

// Send promotional email to all users
exports.sendPromotionalEmail = async (req, res) => {
  try {
    const { subject, message, targetAudience = 'all' } = req.body;
    
    let users;
    switch (targetAudience) {
      case 'active':
        users = await User.find({ 
          status: 'active',
          emailPreferences: { promotional: true }
        });
        break;
      case 'premium':
        users = await User.find({ 
          role: 'premium',
          emailPreferences: { promotional: true }
        });
        break;
      default:
        users = await User.find({ 
          emailPreferences: { promotional: true }
        });
    }

    if (users.length === 0) {
      return res.json({ message: 'No users found for promotional email' });
    }

    await emailService.sendPromotionalEmail(users, message);
    
    res.json({ 
      message: 'Promotional email sent successfully',
      recipients: users.length 
    });
  } catch (error) {
    console.error('Send promotional email error:', error);
    res.status(500).json({ message: 'Error sending promotional email' });
  }
};

// Send review reminder emails
exports.sendReviewReminders = async (req, res) => {
  try {
    // Find orders delivered 7 days ago without reviews
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const orders = await Order.find({
      status: 'delivered',
      deliveredAt: { $lte: sevenDaysAgo },
      reviewReminderSent: { $ne: true }
    }).populate('user');

    for (const order of orders) {
      await emailService.sendReviewReminderEmail(order, order.user);
      
      // Mark reminder as sent
      order.reviewReminderSent = true;
      await order.save();
    }
    
    res.json({ 
      message: 'Review reminders sent successfully',
      remindersSent: orders.length 
    });
  } catch (error) {
    console.error('Send review reminders error:', error);
    res.status(500).json({ message: 'Error sending review reminders' });
  }
};

// Test email configuration
exports.testEmailConfig = async (req, res) => {
  try {
    const { testEmail } = req.body;
    
    const testUser = {
      email: testEmail || process.env.EMAIL_USER,
      name: 'Test User'
    };

    await emailService.sendWelcomeEmail(testUser);
    
    res.json({ message: 'Test email sent successfully' });
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ message: 'Error sending test email' });
  }
};

// Get email statistics
exports.getEmailStats = async (req, res) => {
  try {
    // This would typically come from a database tracking email sends
    // For now, returning mock data
    const stats = {
      totalSent: 1250,
      totalDelivered: 1180,
      totalOpened: 890,
      totalClicked: 320,
      bounceRate: 5.6,
      averageOpenRate: 75.4,
      averageClickRate: 27.1,
      recentActivity: [
        { type: 'welcome', sent: 45, delivered: 44, opened: 35 },
        { type: 'order_confirmation', sent: 120, delivered: 118, opened: 95 },
        { type: 'promotional', sent: 500, delivered: 470, opened: 280 },
        { type: 'review_reminder', sent: 85, delivered: 82, opened: 48 }
      ]
    };

    res.json(stats);
  } catch (error) {
    console.error('Get email stats error:', error);
    res.status(500).json({ message: 'Error fetching email statistics' });
  }
};

// Verify email service configuration
exports.verifyEmailService = async (req, res) => {
  try {
    const isConfigured = await emailService.verifyEmailConfig();
    
    res.json({ 
      configured: isConfigured,
      message: isConfigured ? 
        'Email service is properly configured' : 
        'Email service configuration failed'
    });
  } catch (error) {
    console.error('Verify email service error:', error);
    res.status(500).json({ message: 'Error verifying email service' });
  }
};
