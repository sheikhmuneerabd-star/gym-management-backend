import Attendance from "../models/attendance.model.js";
import User from "../models/user.model.js";

// Check-in member (QR Scan)
export const checkIn = async (req, res) => {
  try {
    const { memberId } = req.body;

    if (!memberId) return res.status(400).json({ message: 'Member ID is required' });

    // Verify member exists
    const member = await User.findById(memberId);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ message: 'Invalid member' });
    }

    // Check if already checked in today
    const today = new Date().toISOString().split('T')[0];
    const existingAttendance = await Attendance.findOne({ 
      memberId, 
      date: today,
      checkOutTime: null 
    });

    if (existingAttendance) {
      return res.status(400).json({ 
        message: 'Member already checked in today',
        attendance: existingAttendance 
      });
    }

    // Create new attendance record
    const newAttendance = new Attendance({
      memberId,
      date: today,
      checkInTime: new Date()
    });

    await newAttendance.save();

    const populated = await Attendance.findById(newAttendance._id)
      .populate('memberId', 'fullName email');

    res.status(201).json({ 
      message: 'Check-in successful', 
      attendance: populated 
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get today's attendance list
export const getTodayAttendance = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const attendances = await Attendance.find({ date: today })
      .populate('memberId', 'fullName email')
      .sort('-checkInTime');

    res.json(attendances);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get attendance history for a member
export const getMemberAttendanceHistory = async (req, res) => {
  try {
    const { memberId } = req.params;
    
    const attendances = await Attendance.find({ memberId })
      .sort('-checkInTime')
      .limit(30); // Last 30 records

    res.json(attendances);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};