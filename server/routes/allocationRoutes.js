import express from 'express';
import {
  getAllAllocations,
  createAllocation,
  vacateAllocation,
  transferAllocation,
  getMyRoom,
} from '../controllers/allocationController.js';
import { protect, adminOnly, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, adminOnly, getAllAllocations)
  .post(protect, adminOnly, createAllocation);

router.get('/my-room', protect, studentOnly, getMyRoom);
router.put('/:id/vacate', protect, adminOnly, vacateAllocation);
router.put('/:id/transfer', protect, adminOnly, transferAllocation);

export default router;
