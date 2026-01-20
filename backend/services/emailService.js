const nodemailer = require('nodemailer');
const fs = require('fs').promises;
const path = require('path');

// Email configuration
const transporter = nodemailer.createTransporter({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Email templates
const emailTemplates = {
  welcome: {
    subject: 'Welcome to ShopHub! 🎉',
    template: 'welcome-email.html'
  },
  orderConfirmation: {
    subject: 'Order Confirmation - ShopHub',
    template: 'order-confirmation.html'
  },
  orderShipped: {
    subject: 'Your Order Has Been Shipped! 🚚',
    template: 'order-shipped.html'
  },
  orderDelivered: {
    subject: 'Your Order Has Been Delivered! 📦',
    template: 'order-delivered.html'
  },
  passwordReset: {
    subject: 'Reset Your Password - ShopHub',
    template: 'password-reset.html'
  },
  promotional: {
    subject: 'Special Offers Just for You! 🎁',
    template: 'promotional.html'
  },
  reviewReminder: {
    subject: 'Review Your Recent Purchase ⭐',
    template: 'review-reminder.html'
  }
};

// Send email function
const sendEmail = async (to, templateType, data = {}) => {
  try {
    const template = emailTemplates[templateType];
    if (!template) {
      throw new Error(`Email template ${templateType} not found`);
    }

    // Read email template
    const templatePath = path.join(__dirname, '../templates', template.template);
    let htmlContent;
    
    try {
      htmlContent = await fs.readFile(templatePath, 'utf8');
    } catch (error) {
      // Fallback to simple HTML template if file doesn't exist
      htmlContent = generateFallbackTemplate(templateType, data);
    }

    // Replace template variables
    htmlContent = replaceTemplateVariables(htmlContent, data);

    const mailOptions = {
      from: `"ShopHub" <${process.env.EMAIL_USER}>`,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject: template.subject,
      html: htmlContent
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

// Replace template variables
const replaceTemplateVariables = (template, data) => {
  let result = template;
  
  // Common variables
  const commonVars = {
    '{{customerName}}': data.customerName || 'Valued Customer',
    '{{shopName}}': 'ShopHub',
    '{{shopUrl}}': process.env.FRONTEND_URL || 'http://localhost:3000',
    '{{shopEmail}}': process.env.EMAIL_USER,
    '{{currentYear}}': new Date().getFullYear()
  };

  // Replace common variables
  Object.entries(commonVars).forEach(([key, value]) => {
    const regex = new RegExp(key.replace(/[{}]/g, '\\$&'), 'g');
    result = result.replace(regex, value);
  });

  // Replace specific data variables
  Object.entries(data).forEach(([key, value]) => {
    if (typeof value === 'object') {
      // Handle nested objects
      Object.entries(value).forEach(([nestedKey, nestedValue]) => {
        const regex = new RegExp(`{{${key}.${nestedKey}}}`, 'g');
        result = result.replace(regex, nestedValue);
      });
    } else {
      const regex = new RegExp(`{{${key}}}`, 'g');
      result = result.replace(regex, value);
    }
  });

  return result;
};

// Generate fallback template
const generateFallbackTemplate = (templateType, data) => {
  const baseTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>{{subject}}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4f46e5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .footer { background: #e5e7eb; padding: 20px; text-align: center; }
        .button { display: inline-block; padding: 12px 24px; background: #4f46e5; color: white; text-decoration: none; border-radius: 4px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>ShopHub</h1>
        </div>
        <div class="content">
          {{content}}
        </div>
        <div class="footer">
          <p>&copy; {{currentYear}} ShopHub. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  let content = '';
  
  switch (templateType) {
    case 'welcome':
      content = `
        <h2>Welcome to ShopHub!</h2>
        <p>Hi {{customerName}},</p>
        <p>Thank you for joining ShopHub! We're excited to have you as part of our community.</p>
        <p>Start shopping now and discover amazing products at great prices!</p>
        <a href="{{shopUrl}}" class="button">Start Shopping</a>
      `;
      break;
    
    case 'orderConfirmation':
      content = `
        <h2>Order Confirmation</h2>
        <p>Hi {{customerName}},</p>
        <p>Thank you for your order! We've received your order #{{order.orderNumber}} and it's being processed.</p>
        <p><strong>Order Details:</strong></p>
        <ul>
          <li>Order Number: {{order.orderNumber}}</li>
          <li>Total: ${{order.total}}</li>
          <li>Payment Method: {{order.paymentMethod}}</li>
        </ul>
        <p>We'll send you another email when your order ships.</p>
        <a href="{{shopUrl}}/orders" class="button">View Your Orders</a>
      `;
      break;
    
    case 'orderShipped':
      content = `
        <h2>Your Order Has Been Shipped!</h2>
        <p>Hi {{customerName}},</p>
        <p>Great news! Your order #{{order.orderNumber}} has been shipped and is on its way to you.</p>
        <p><strong>Shipping Details:</strong></p>
        <ul>
          <li>Tracking Number: {{order.trackingNumber}}</li>
          <li>Carrier: {{order.carrier}}</li>
          <li>Estimated Delivery: {{order.estimatedDelivery}}</li>
        </ul>
        <a href="{{shopUrl}}/orders" class="button">Track Your Order</a>
      `;
      break;
    
    case 'orderDelivered':
      content = `
        <h2>Your Order Has Been Delivered!</h2>
        <p>Hi {{customerName}},</p>
        <p>Your order #{{order.orderNumber}} has been delivered. We hope you enjoy your purchase!</p>
        <p>Please take a moment to review the products you received.</p>
        <a href="{{shopUrl}}/orders" class="button">Review Your Order</a>
      `;
      break;
    
    case 'passwordReset':
      content = `
        <h2>Reset Your Password</h2>
        <p>Hi {{customerName}},</p>
        <p>We received a request to reset your password. Click the link below to reset it:</p>
        <a href="{{shopUrl}}/reset-password?token={{resetToken}}" class="button">Reset Password</a>
        <p>If you didn't request this, please ignore this email.</p>
      `;
      break;
    
    case 'promotional':
      content = `
        <h2>Special Offers Just for You!</h2>
        <p>Hi {{customerName}},</p>
        <p>Check out our latest deals and special offers!</p>
        <p>{{promoMessage}}</p>
        <a href="{{shopUrl}}" class="button">Shop Now</a>
      `;
      break;
    
    case 'reviewReminder':
      content = `
        <h2>Review Your Recent Purchase</h2>
        <p>Hi {{customerName}},</p>
        <p>How was your experience with order #{{order.orderNumber}}?</p>
        <p>Your feedback helps us improve and helps other customers make informed decisions.</p>
        <a href="{{shopUrl}}/orders/{{order._id}}" class="button">Leave a Review</a>
      `;
      break;
    
    default:
      content = `
        <h2>Hello {{customerName}},</h2>
        <p>This is a notification from ShopHub.</p>
      `;
  }

  return baseTemplate.replace('{{content}}', content).replace('{{subject}}', emailTemplates[templateType].subject);
};

// Send welcome email
const sendWelcomeEmail = async (user) => {
  return await sendEmail(user.email, 'welcome', {
    customerName: user.name,
    user: {
      name: user.name,
      email: user.email
    }
  });
};

// Send order confirmation email
const sendOrderConfirmationEmail = async (order, user) => {
  return await sendEmail(user.email, 'orderConfirmation', {
    customerName: user.name,
    order: {
      orderNumber: order.orderNumber,
      total: order.total,
      paymentMethod: order.paymentMethod,
      _id: order._id
    }
  });
};

// Send order shipped email
const sendOrderShippedEmail = async (order, user) => {
  return await sendEmail(user.email, 'orderShipped', {
    customerName: user.name,
    order: {
      orderNumber: order.orderNumber,
      trackingNumber: order.trackingNumber,
      carrier: order.carrier,
      estimatedDelivery: order.estimatedDelivery,
      _id: order._id
    }
  });
};

// Send order delivered email
const sendOrderDeliveredEmail = async (order, user) => {
  return await sendEmail(user.email, 'orderDelivered', {
    customerName: user.name,
    order: {
      orderNumber: order.orderNumber,
      _id: order._id
    }
  });
};

// Send password reset email
const sendPasswordResetEmail = async (user, resetToken) => {
  return await sendEmail(user.email, 'passwordReset', {
    customerName: user.name,
    resetToken: resetToken
  });
};

// Send promotional email
const sendPromotionalEmail = async (users, promoMessage) => {
  const emails = users.map(user => user.email);
  return await sendEmail(emails, 'promotional', {
    promoMessage: promoMessage
  });
};

// Send review reminder email
const sendReviewReminderEmail = async (order, user) => {
  return await sendEmail(user.email, 'reviewReminder', {
    customerName: user.name,
    order: {
      orderNumber: order.orderNumber,
      _id: order._id
    }
  });
};

// Verify email configuration
const verifyEmailConfig = async () => {
  try {
    await transporter.verify();
    console.log('Email configuration verified successfully');
    return true;
  } catch (error) {
    console.error('Email configuration error:', error);
    return false;
  }
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendOrderConfirmationEmail,
  sendOrderShippedEmail,
  sendOrderDeliveredEmail,
  sendPasswordResetEmail,
  sendPromotionalEmail,
  sendReviewReminderEmail,
  verifyEmailConfig,
  transporter
};
