import express from 'express';
import {
  getDailyAttendance,
  markAttendance,
  markQuickAllPresent,
  getMyAttendance,
  getStudentAttendanceHistory,
} from '../controllers/attendanceController.js';
import { protect, adminOnly, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, adminOnly, getDailyAttendance)
  .post(protect, adminOnly, markAttendance);

router.post('/quick-present', protect, adminOnly, markQuickAllPresent);
router.get('/my-attendance', protect, studentOnly, getMyAttendance);
router.get('/student/:id', protect, adminOnly, getStudentAttendanceHistory);

export default router;
