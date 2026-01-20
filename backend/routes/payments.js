const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { auth } = require('../middleware/auth');
const Order = require('../models/Order');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create Stripe payment intent
router.post('/stripe/create-intent', auth, [
  body('orderId').isMongoId().withMessage('Invalid order ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { orderId } = req.body;

    const order = await Order.findOne({ 
      _id: orderId, 
      user: req.userId,
      paymentStatus: 'pending'
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found or already paid' });
    }

    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.total * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        orderId: order._id.toString(),
        userId: req.userId
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Create Stripe payment intent error:', error);
    res.status(500).json({ message: 'Server error creating payment intent' });
  }
});

// Confirm Stripe payment
router.post('/stripe/confirm', auth, [
  body('paymentIntentId').notEmpty().withMessage('Payment intent ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { paymentIntentId } = req.body;

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: 'Payment not successful' });
    }

    const orderId = paymentIntent.metadata.orderId;
    const order = await Order.findOne({ 
      _id: orderId, 
      user: req.userId 
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update order payment status
    order.paymentStatus = 'paid';
    order.paymentId = paymentIntentId;
    order.status = 'confirmed';
    await order.save();

    res.json({
      message: 'Payment confirmed successfully',
      order
    });
  } catch (error) {
    console.error('Confirm Stripe payment error:', error);
    res.status(500).json({ message: 'Server error confirming payment' });
  }
});

// Create PayPal order
router.post('/paypal/create-order', auth, [
  body('orderId').isMongoId().withMessage('Invalid order ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { orderId } = req.body;

    const order = await Order.findOne({ 
      _id: orderId, 
      user: req.userId,
      paymentStatus: 'pending'
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found or already paid' });
    }

    // This would integrate with PayPal SDK
    // For now, return a mock response
    res.json({
      paypalOrderId: 'PAYPAL_' + Date.now(),
      amount: order.total
    });
  } catch (error) {
    console.error('Create PayPal order error:', error);
    res.status(500).json({ message: 'Server error creating PayPal order' });
  }
});

// Capture PayPal payment
router.post('/paypal/capture', auth, [
  body('paypalOrderId').notEmpty().withMessage('PayPal order ID is required'),
  body('orderId').isMongoId().withMessage('Invalid order ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { paypalOrderId, orderId } = req.body;

    const order = await Order.findOne({ 
      _id: orderId, 
      user: req.userId 
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // This would integrate with PayPal SDK to capture payment
    // For now, simulate successful payment
    order.paymentStatus = 'paid';
    order.paymentId = paypalOrderId;
    order.paymentMethod = 'paypal';
    order.status = 'confirmed';
    await order.save();

    res.json({
      message: 'PayPal payment captured successfully',
      order
    });
  } catch (error) {
    console.error('Capture PayPal payment error:', error);
    res.status(500).json({ message: 'Server error capturing PayPal payment' });
  }
});

// Process Cash on Delivery
router.post('/cod/confirm', auth, [
  body('orderId').isMongoId().withMessage('Invalid order ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { orderId } = req.body;

    const order = await Order.findOne({ 
      _id: orderId, 
      user: req.userId,
      paymentMethod: 'cod'
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // For COD, payment is collected on delivery
    order.paymentStatus = 'pending';
    order.status = 'confirmed';
    await order.save();

    res.json({
      message: 'Cash on Delivery order confirmed successfully',
      order
    });
  } catch (error) {
    console.error('Confirm COD order error:', error);
    res.status(500).json({ message: 'Server error confirming COD order' });
  }
});

// Get payment methods
router.get('/methods', auth, async (req, res) => {
  try {
    const paymentMethods = [
      {
        id: 'stripe',
        name: 'Credit/Debit Card',
        description: 'Pay securely with your credit or debit card',
        enabled: true,
        icon: 'credit-card'
      },
      {
        id: 'paypal',
        name: 'PayPal',
        description: 'Pay with your PayPal account',
        enabled: true,
        icon: 'paypal'
      },
      {
        id: 'cod',
        name: 'Cash on Delivery',
        description: 'Pay when you receive your order',
        enabled: true,
        icon: 'cash'
      }
    ];

    res.json({ paymentMethods });
  } catch (error) {
    console.error('Get payment methods error:', error);
    res.status(500).json({ message: 'Server error fetching payment methods' });
  }
});

// Webhook for Stripe events
router.post('/stripe/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      // Update order status
      await Order.findOneAndUpdate(
        { paymentId: paymentIntent.id },
        { 
          paymentStatus: 'paid',
          status: 'confirmed'
        }
      );
      break;
    case 'payment_intent.payment_failed':
      // Handle failed payment
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

module.exports = router;
