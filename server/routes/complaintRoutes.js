import express from 'express';
import {
  getComplaints,
  createComplaint,
  updateComplaintStatus,
  deleteComplaint,
} from '../controllers/complaintController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getComplaints)
  .post(protect, createComplaint);

router.put('/:id/status', protect, adminOnly, updateComplaintStatus);
router.delete('/:id', protect, deleteComplaint);

export default router;
