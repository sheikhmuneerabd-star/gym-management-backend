import Payment from "../models/payment.model.js";
import Subscription from "../models/subscription.model.js";

// Get member's payment history
export const getMyPaymentHistory = async (req, res) => {
  try {
    const memberId = req.user._id;
    
    const payments = await Payment.find({ memberId })
      .populate({
        path: 'subscriptionId',
        populate: {
          path: 'planId',
          select: 'name price duration'
        }
      })
      .sort('-paymentDate');

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get member's current subscription
export const getMySubscription = async (req, res) => {
  try {
    const memberId = req.user._id;
    
    const subscription = await Subscription.findOne({ 
      memberId, 
      status: 'active' 
    })
      .populate('planId', 'name price duration features')
      .sort('-startDate');

    if (!subscription) {
      return res.json({ 
        subscription: null, 
        message: 'No active subscription' 
      });
    }

    // Calculate days remaining
    const now = new Date();
    const endDate = new Date(subscription.endDate);
    const daysRemaining = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));

    res.json({ 
      subscription,
      daysRemaining: daysRemaining > 0 ? daysRemaining : 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};