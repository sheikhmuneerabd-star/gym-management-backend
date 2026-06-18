import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

// Register User
export const register = async (req, res) => {
  try {
    console.log('📥 Register Request Body:', req.body);
    
    const { fullName, email, phone, password } = req.body;

    // Validation
    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ 
        message: 'All fields are required: fullName, email, phone, password' 
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user (sirf 4 fields)
    const newUser = new User({
      fullName,
      email,
      phone,
      password: hashedPassword,
    });

    await newUser.save();

    console.log('✅ User registered:', newUser.email);

    res.status(201).json({ 
      message: 'Registration successful! Please login.',
      userId: newUser._id
    });
  } catch (error) {
    console.error('❌ Registration Error:', error);
    res.status(500).json({ 
      message: 'Server error during registration', 
      error: error.message 
    });
  }
};

// Login User
export const login = async (req, res) => {
  try {
    console.log('📥 Login Request Body:', req.body); // ← Check karein kya aa raha hai
    
    const { email, password } = req.body;

    if (!email || !password) {
      console.error('❌ Email or password missing');
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.error('❌ User not found with email:', email);
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.error('❌ Password does not match for:', email);
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('✅ Login successful for:', user.email, 'Role:', user.role);

    res.json({
      message: 'Login successful',
      token,
      user: { 
        id: user._id, 
        fullName: user.fullName, 
        email: user.email, 
        role: user.role 
      }
    });
  } catch (error) {
    console.error('❌ Login Error:', error);
    res.status(500).json({ 
      message: 'Server error during login', 
      error: error.message 
    });
  }
};