import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';

// Get all members
export const getAllMembers = async (req, res) => {
  try {
    const members = await User.find({ role: 'member' }).select('-password').sort('-createdAt');
    res.json(members);
  } catch (error) {
    console.error('❌ Error fetching members:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single member
export const getMemberById = async (req, res) => {
  try {
    const member = await User.findById(req.params.id).select('-password');
    if (!member) return res.status(404).json({ message: 'Member not found' });
    res.json(member);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ✅ ADD NEW MEMBER (Admin side se)
export const addMember = async (req, res) => {
  try {
    const { fullName, email, phone, password, address, fitnessGoal } = req.body;

    // Validation
    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ message: 'All required fields must be filled' });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new member
    const newMember = new User({
      fullName,
      email,
      phone,
      password: hashedPassword,
      address,
      fitnessGoal,
      role: 'member', // Always member when admin adds
    });

    await newMember.save();

    res.status(201).json({ 
      message: 'Member added successfully', 
      member: { ...newMember.toObject(), password: undefined }
    });
  } catch (error) {
    console.error('❌ Error adding member:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update member
export const updateMember = async (req, res) => {
  try {
    const { fullName, email, phone, address, fitnessGoal } = req.body;
    
    const updatedMember = await User.findByIdAndUpdate(
      req.params.id,
      { fullName, email, phone, address, fitnessGoal },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedMember) return res.status(404).json({ message: 'Member not found' });

    res.json({ message: 'Member updated successfully', member: updatedMember });
  } catch (error) {
    console.error('❌ Error updating member:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete member
export const deleteMember = async (req, res) => {
  try {
    const deletedMember = await User.findByIdAndDelete(req.params.id);
    if (!deletedMember) return res.status(404).json({ message: 'Member not found' });
    res.json({ message: 'Member deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};