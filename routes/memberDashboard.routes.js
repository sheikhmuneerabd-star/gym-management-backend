import express from 'express';
import { bookClass, cancelClassBooking, getMemberClasses, getMemberPayments, getMemberSubscription } from '../controllers/memberDashboard.controller.js';
import { protect } from '../meddlewares/authMiddleware.js';

const memberDashboardRouter = express.Router();

memberDashboardRouter.get('/subscription/:memberId', protect, getMemberSubscription);
memberDashboardRouter.get('/payments/:memberId', protect, getMemberPayments);
memberDashboardRouter.get('/classes/:memberId', protect, getMemberClasses);
memberDashboardRouter.post('/book-class', protect, bookClass);
memberDashboardRouter.post('/cancel-class', protect, cancelClassBooking);

export default memberDashboardRouter;