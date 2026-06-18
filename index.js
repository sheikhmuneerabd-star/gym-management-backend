import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';
import memberRouter from './routes/member.routes.js';
import trainerRouter from './routes/trainer.routes.js';
import classRouter from './routes/class.routes.js';
import planRouter from './routes/plan.routes.js';
import paymentRouter from './routes/payment.routes.js';
import memberDashboardRouter from './routes/memberDashboard.routes.js';
import analyticsRouter from './routes/analytics.routes.js';
import profileRouter from './routes/profile.routes.js';
import memberPaymentsRouter from './routes/memberPayments.routes.js';
import attendanceRouter from './routes/attendance.routes.js';

dotenv.config();
const app = express();

// Middleware
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/members', memberRouter);
app.use('/api/v1/trainers', trainerRouter);
app.use('/api/v1/classes', classRouter);
app.use('/api/v1/plans', planRouter);
app.use('/api/v1/payments', paymentRouter);
app.use('/api/v1/member-dashboard', memberDashboardRouter);
app.use('/api/v1/analytics', analyticsRouter);
app.use('/api/v1/profile', profileRouter);
app.use('/api/v1/member-payments', memberPaymentsRouter);
app.use('/api/v1/attendance', attendanceRouter);

// Test Route
app.get('/', (req, res) => res.send('Gym Management API is Running! 🏋️‍♂️'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));