import Payment from '../models/payment.model.js';
import Plan from '../models/plan.model.js';
import Subscription from '../models/subscription.model.js';
import User from '../models/user.model.js';

// Get all payments with member details
export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('memberId', 'fullName email')
      .populate('subscriptionId', 'planId')
      .sort('-paymentDate');
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get payment statistics
export const getPaymentStats = async (req, res) => {
  try {
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const monthlyRevenue = await Payment.aggregate([
      { 
        $match: { 
          status: 'success',
          paymentDate: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 1)) }
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const activeSubscriptions = await Subscription.countDocuments({ status: 'active' });
    const totalPayments = await Payment.countDocuments();

    res.json({
      totalRevenue: totalRevenue[0]?.total || 0,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      activeSubscriptions,
      totalPayments
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add new payment
export const addPayment = async (req, res) => {
  try {
    const { memberId, subscriptionId, amount, paymentMethod, transactionId, notes } = req.body;

    if (!memberId || !amount || !paymentMethod) {
      return res.status(400).json({ message: 'Required fields are missing' });
    }

    // Create payment
    const newPayment = new Payment({
      memberId,
      subscriptionId,
      amount,
      paymentMethod,
      transactionId,
      notes,
      status: 'success'
    });

    await newPayment.save();

    // If subscriptionId provided, update subscription status
    if (subscriptionId) {
      await Subscription.findByIdAndUpdate(subscriptionId, { status: 'active' });
    }

    const populatedPayment = await Payment.findById(newPayment._id)
      .populate('memberId', 'fullName email');

    res.status(201).json({ message: 'Payment recorded successfully', payment: populatedPayment });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create new subscription - SECURE VERSION (Member sirf apne liye)
export const createSubscription = async (req, res) => {
  try {
    const { planId, startDate, paymentMethod, amount } = req.body;

    // ✅ SECURITY: Member ID token se lenge, frontend se nahi
    const memberId = req.user._id; // ← YEH ZAROORI HAI!

    if (!planId || !startDate) {
      return res.status(400).json({ message: 'Required fields are missing' });
    }

    // Get plan details
    const plan = await Plan.findById(planId);
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }

    // Check if member already has active subscription
    const existingSubscription = await Subscription.findOne({ 
      memberId, 
      status: 'active' 
    });
    
    if (existingSubscription) {
      return res.status(400).json({ 
        message: 'You already have an active subscription. Please wait until it expires.' 
      });
    }

    // Calculate end date
    const start = new Date(startDate);
    const end = new Date(start);
    end.setMonth(end.getMonth() + plan.duration);

    // Create subscription for LOGGED-IN MEMBER ONLY
    const newSubscription = new Subscription({
      memberId, // ← Token se aaya, frontend se nahi
      planId,
      startDate: start,
      endDate: end,
      amount: amount || plan.price,
      status: 'active',
      paymentMethod
    });

    await newSubscription.save();

    // Create payment record
    const newPayment = new Payment({
      memberId, // ← Same member
      subscriptionId: newSubscription._id,
      amount: amount || plan.price,
      paymentMethod,
      status: 'success'
    });

    await newPayment.save();

    // Update user's selectedPlan
    await User.findByIdAndUpdate(memberId, { selectedPlan: plan.name });

    const populatedSubscription = await Subscription.findById(newSubscription._id)
      .populate('memberId', 'fullName email')
      .populate('planId', 'name price duration');

    res.status(201).json({ 
      message: 'Subscription created successfully', 
      subscription: populatedSubscription 
    });
  } catch (error) {
    console.error('Error creating subscription:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get member subscriptions
export const getMemberSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({ memberId: req.params.memberId })
      .populate('planId', 'name price duration')
      .sort('-startDate');
    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete payment
export const deletePayment = async (req, res) => {
  try {
    const deletedPayment = await Payment.findByIdAndDelete(req.params.id);
    if (!deletedPayment) return res.status(404).json({ message: 'Payment not found' });
    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};