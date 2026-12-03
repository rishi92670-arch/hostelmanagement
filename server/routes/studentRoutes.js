import express from 'express';
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  resetStudentPassword,
  deleteStudent,
} from '../controllers/studentController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, adminOnly, getStudents)
  .post(protect, adminOnly, createStudent);

router.route('/:id')
  .get(protect, adminOnly, getStudentById)
  .put(protect, adminOnly, updateStudent)
  .delete(protect, adminOnly, deleteStudent);

router.put('/:id/reset-password', protect, adminOnly, resetStudentPassword);

export default router;

