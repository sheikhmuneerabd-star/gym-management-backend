import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';

// Get logged-in member's profile
export const getMyProfile = async (req, res) => {
  try {
    // req.user._id auth middleware (protect) se aata hai
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update member's profile
export const updateMyProfile = async (req, res) => {
  try {
    const { fullName, phone, address, height, weight, fitnessGoal, medicalConditions } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { fullName, phone, address, height, weight, fitnessGoal, medicalConditions },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'Profile updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Change password
export const changeMyPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: 'User not found' });

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

    // Hash new password and save
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};