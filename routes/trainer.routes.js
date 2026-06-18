import express from 'express';
import { addTrainer, deleteTrainer, getAllTrainers, getTrainerById, updateTrainer } from '../controllers/trainer.controller.js';

const trainerRouter = express.Router();

trainerRouter.get('/', getAllTrainers);
trainerRouter.get('/:id', getTrainerById);
trainerRouter.post('/', addTrainer);
trainerRouter.put('/:id', updateTrainer);
trainerRouter.delete('/:id', deleteTrainer);

export default trainerRouter;