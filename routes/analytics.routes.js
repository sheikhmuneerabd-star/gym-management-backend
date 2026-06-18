import express from 'express';
import { getClassPopularity, getMemberGrowth, getOverallStats, getPlanDistribution, getRevenueAnalytics, getTrainerPerformance } from '../controllers/analytics.controller.js';

const analyticsRouter = express.Router();

analyticsRouter.get('/revenue', getRevenueAnalytics);
analyticsRouter.get('/member-growth', getMemberGrowth);
analyticsRouter.get('/plan-distribution', getPlanDistribution);
analyticsRouter.get('/class-popularity', getClassPopularity);
analyticsRouter.get('/trainer-performance', getTrainerPerformance);
analyticsRouter.get('/overall-stats', getOverallStats);

export default analyticsRouter;