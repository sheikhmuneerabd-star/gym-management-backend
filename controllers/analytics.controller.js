import Class from "../models/class.model.js";
import Payment from "../models/payment.model.js";
import Plan from "../models/plan.model.js";
import Subscription from "../models/subscription.model.js";
import User from "../models/user.model.js";

// Get revenue analytics
export const getRevenueAnalytics = async (req, res) => {
  try {
    const { period = 'monthly' } = req.query; // monthly, yearly
    
    let groupFormat;
    if (period === 'yearly') {
      groupFormat = { year: { $year: '$paymentDate' } };
    } else {
      groupFormat = { 
        year: { $year: '$paymentDate' },
        month: { $month: '$paymentDate' }
      };
    }

    const revenueData = await Payment.aggregate([
      { $match: { status: 'success' } },
      { $group: { 
        _id: groupFormat,
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({
      revenueData,
      totalRevenue: totalRevenue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get member growth analytics
export const getMemberGrowth = async (req, res) => {
  try {
    const memberGrowth = await User.aggregate([
      { $match: { role: 'member' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const totalMembers = await User.countDocuments({ role: 'member' });
    const activeMembers = await Subscription.countDocuments({ status: 'active' });

    res.json({
      memberGrowth,
      totalMembers,
      activeMembers,
      inactiveMembers: totalMembers - activeMembers
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get plan distribution
export const getPlanDistribution = async (req, res) => {
  try {
    const planDistribution = await Subscription.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$planId',
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'plans',
          localField: '_id',
          foreignField: '_id',
          as: 'planInfo'
        }
      },
      { $unwind: '$planInfo' },
      {
        $project: {
          planName: '$planInfo.name',
          count: 1,
          price: '$planInfo.price'
        }
      }
    ]);

    res.json(planDistribution);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get class popularity
export const getClassPopularity = async (req, res) => {
  try {
    const classPopularity = await Class.aggregate([
      {
        $project: {
          name: 1,
          enrolledCount: { $size: '$enrolledMembers' },
          capacity: 1
        }
      },
      { $sort: { enrolledCount: -1 } },
      { $limit: 10 }
    ]);

    res.json(classPopularity);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get trainer performance
export const getTrainerPerformance = async (req, res) => {
  try {
    const trainerPerformance = await Class.aggregate([
      {
        $group: {
          _id: '$trainerId',
          totalClasses: { $sum: 1 },
          totalEnrollments: { $sum: { $size: '$enrolledMembers' } }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'trainerInfo'
        }
      },
      { $unwind: '$trainerInfo' },
      {
        $project: {
          trainerName: '$trainerInfo.fullName',
          specialization: '$trainerInfo.specialization',
          totalClasses: 1,
          totalEnrollments: 1
        }
      },
      { $sort: { totalEnrollments: -1 } }
    ]);

    res.json(trainerPerformance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get overall dashboard stats
export const getOverallStats = async (req, res) => {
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

    const totalMembers = await User.countDocuments({ role: 'member' });
    const activeMembers = await Subscription.countDocuments({ status: 'active' });
    const totalTrainers = await User.countDocuments({ role: 'trainer' });
    const totalClasses = await Class.countDocuments();
    const totalPlans = await Plan.countDocuments({ isActive: true });

    res.json({
      totalRevenue: totalRevenue[0]?.total || 0,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      totalMembers,
      activeMembers,
      totalTrainers,
      totalClasses,
      totalPlans
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};