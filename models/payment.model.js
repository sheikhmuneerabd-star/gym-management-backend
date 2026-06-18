import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
  amount: { type: Number, required: true },
  paymentDate: { type: Date, default: Date.now },
  paymentMethod: { type: String, enum: ['cash', 'card', 'online'], required: true },
  status: { type: String, enum: ['success', 'pending', 'failed'], default: 'success' },
  transactionId: { type: String },
  notes: { type: String },
}, { timestamps: true });

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;