import express from 'express';
import { addMember, deleteMember, getAllMembers, getMemberById, updateMember } from '../controllers/member.controller.js';

const memberRouter = express.Router();

memberRouter.get('/', getAllMembers);
memberRouter.get('/:id', getMemberById);
memberRouter.post('/', addMember);        // ← YEH ADD KIYA
memberRouter.put('/:id', updateMember);
memberRouter.delete('/:id', deleteMember);

export default memberRouter;