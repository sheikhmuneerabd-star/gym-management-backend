import Class from "../models/class.model.js";
import Payment from "../models/payment.model.js";
import Subscription from "../models/subscription.model.js";

// Get member's current subscription
export const getMemberSubscription = async (req, res) => {
  try {
    const memberId = req.params.memberId;
    
    const subscription = await Subscription.findOne({ memberId })
      .populate('planId', 'name price duration features')
      .sort('-startDate');

    if (!subscription) {
      return res.json({ subscription: null, message: 'No active subscription' });
    }

    const now = new Date();
    const isExpired = now > subscription.endDate;
    
    if (isExpired && subscription.status === 'active') {
      subscription.status = 'expired';
      await subscription.save();
    }

    res.json({ 
      subscription,
      daysRemaining: isExpired ? 0 : Math.ceil((subscription.endDate - now) / (1000 * 60 * 60 * 24))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get member's payment history
export const getMemberPayments = async (req, res) => {
  try {
    const memberId = req.params.memberId;
    
    const payments = await Payment.find({ memberId })
      .populate('subscriptionId', 'planId')
      .sort('-paymentDate');

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get member's booked classes
export const getMemberClasses = async (req, res) => {
  try {
    const memberId = req.params.memberId;
    
    const classes = await Class.find({ enrolledMembers: memberId })
      .populate('trainerId', 'fullName specialization')
      .sort({ dayOfWeek: 1, startTime: 1 });

    res.json(classes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ✅ Book a class - SECURE VERSION (Token se member ID lenge)
export const bookClass = async (req, res) => {
  try {
    const { classId } = req.body;
    
    // Member ID token se lenge (req.user auth middleware se aata hai)
    const memberId = req.user._id;

    const classItem = await Class.findById(classId);
    if (!classItem) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Check capacity
    if (classItem.enrolledMembers.length >= classItem.capacity) {
      return res.status(400).json({ message: 'Class is full' });
    }

    // Check if already enrolled
    if (classItem.enrolledMembers.includes(memberId)) {
      return res.status(400).json({ message: 'You have already booked this class' });
    }

    // Add member to class
    classItem.enrolledMembers.push(memberId);
    await classItem.save();

    const populatedClass = await Class.findById(classId)
      .populate('trainerId', 'fullName specialization');

    res.json({ 
      message: 'Class booked successfully', 
      class: populatedClass 
    });
  } catch (error) {
    console.error('Error booking class:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ✅ Cancel class booking - SECURE VERSION
export const cancelClassBooking = async (req, res) => {
  try {
    const { classId } = req.body;
    
    // Member ID token se lenge
    const memberId = req.user._id;

    const classItem = await Class.findById(classId);
    if (!classItem) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Remove member from class
    classItem.enrolledMembers = classItem.enrolledMembers.filter(
      id => id.toString() !== memberId.toString()
    );
    await classItem.save();

    res.json({ message: 'Class booking cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};