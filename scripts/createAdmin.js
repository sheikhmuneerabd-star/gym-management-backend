import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/user.model.js';

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@gym.com' });
    if (existingAdmin) {
      console.log('⚠️ Admin already exists!');
      console.log('Email: admin@gym.com');
      console.log('Password: admin123');
      process.exit(0);
    }

    // Create admin
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    const admin = new User({
      fullName: 'Super Admin',
      email: 'admin@gym.com',
      phone: '1234567890',
      password: hashedPassword,
      role: 'admin',
    });

    await admin.save();

    console.log('✅ Admin created successfully!');
    console.log('📧 Email: admin@gym.com');
    console.log('🔑 Password: admin123');
    console.log('\n⚠️  Please change this password after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();