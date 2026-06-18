import express from 'express';
import { getMyPaymentHistory, getMySubscription } from '../controllers/memberPayments.controller.js';
import { protect } from '../meddlewares/authMiddleware.js';

const memberPaymentsRouter = express.Router();

// Member apni payment history dekh sake
memberPaymentsRouter.get('/history', protect, getMyPaymentHistory);
memberPaymentsRouter.get('/subscription', protect, getMySubscription);

export default memberPaymentsRouter;