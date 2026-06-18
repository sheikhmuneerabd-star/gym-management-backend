import express from 'express';
import { addPayment, createSubscription, deletePayment, getAllPayments, getMemberSubscriptions, getPaymentStats } from '../controllers/payment.controller.js';
import { protect } from '../meddlewares/authMiddleware.js';

const paymentRouter = express.Router();

paymentRouter.get('/', getAllPayments);
paymentRouter.get('/stats', getPaymentStats);
paymentRouter.post('/', addPayment);
paymentRouter.post('/subscription', protect, createSubscription);
paymentRouter.get('/member/:memberId', getMemberSubscriptions);
paymentRouter.delete('/:id', deletePayment);

export default paymentRouter;