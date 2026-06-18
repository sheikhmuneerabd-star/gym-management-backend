import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';

// Get all trainers
export const getAllTrainers = async (req, res) => {
  try {
    const trainers = await User.find({ role: 'trainer' }).select('-password').sort('-createdAt');
    res.json(trainers);
  } catch (error) {
    console.error('❌ Error fetching trainers:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single trainer
export const getTrainerById = async (req, res) => {
  try {
    const trainer = await User.findById(req.params.id).select('-password');
    if (!trainer) return res.status(404).json({ message: 'Trainer not found' });
    res.json(trainer);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add new trainer
export const addTrainer = async (req, res) => {
  try {
    const { fullName, email, phone, password, specialization, experience } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ message: 'All required fields must be filled' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newTrainer = new User({
      fullName,
      email,
      phone,
      password: hashedPassword,
      specialization: specialization || 'General',
      experience: experience || '0',
      role: 'trainer', // Always trainer when admin adds
    });

    await newTrainer.save();

    res.status(201).json({ 
      message: 'Trainer added successfully', 
      trainer: { ...newTrainer.toObject(), password: undefined }
    });
  } catch (error) {
    console.error('❌ Error adding trainer:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update trainer
export const updateTrainer = async (req, res) => {
  try {
    const { fullName, email, phone, specialization, experience } = req.body;
    
    const updatedTrainer = await User.findByIdAndUpdate(
      req.params.id,
      { fullName, email, phone, specialization, experience },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedTrainer) return res.status(404).json({ message: 'Trainer not found' });

    res.json({ message: 'Trainer updated successfully', trainer: updatedTrainer });
  } catch (error) {
    console.error('❌ Error updating trainer:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete trainer
export const deleteTrainer = async (req, res) => {
  try {
    const deletedTrainer = await User.findByIdAndDelete(req.params.id);
    if (!deletedTrainer) return res.status(404).json({ message: 'Trainer not found' });
    res.json({ message: 'Trainer deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};