import express from 'express';
import { checkIn, getMemberAttendanceHistory, getTodayAttendance } from '../controllers/attendance.controller.js';

const attendanceRouter = express.Router();

attendanceRouter.post('/check-in', checkIn);
attendanceRouter.get('/today', getTodayAttendance);
attendanceRouter.get('/history/:memberId', getMemberAttendanceHistory);

export default attendanceRouter;