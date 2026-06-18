import mongoose from 'mongoose';

const planSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  duration: { type: Number, required: true }, // Months mein (e.g., 1, 3, 6, 12)
  features: [{ type: String }], // Array of strings
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const Plan = mongoose.model('Plan', planSchema)
export default Plan;