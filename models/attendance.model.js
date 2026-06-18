import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  checkInTime: { type: Date, default: Date.now },
  checkOutTime: { type: Date },
  date: { type: String, required: true }, // YYYY-MM-DD format for easy filtering
}, { timestamps: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;