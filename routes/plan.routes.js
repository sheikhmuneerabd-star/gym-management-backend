import express from 'express';
import { addPlan, deletePlan, getAllPlans, updatePlan } from '../controllers/plan.controller.js';

const planRouter = express.Router();

planRouter.get('/', getAllPlans);
planRouter.post('/', addPlan);
planRouter.put('/:id', updatePlan);
planRouter.delete('/:id', deletePlan);

export default planRouter;