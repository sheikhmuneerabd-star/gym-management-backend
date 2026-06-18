import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'trainer', 'member'], default: 'member' },
  dateOfBirth: String,
  gender: String,
  address: String,
  emergencyContact: String,
  height: String,
  weight: String,
  fitnessGoal: String,
  medicalConditions: String,
  selectedPlan: String,
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;