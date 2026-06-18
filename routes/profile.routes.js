import express from 'express';
import { changeMyPassword, getMyProfile, updateMyProfile } from '../controllers/profile.controller.js';
import { protect } from '../meddlewares/authMiddleware.js';

const profileRouter = express.Router();

// Sab routes ko protect karein taake sirf logged-in user access kar sake
profileRouter.get('/', protect, getMyProfile);
profileRouter.put('/update', protect, updateMyProfile);
profileRouter.put('/change-password', protect, changeMyPassword);

export default profileRouter;