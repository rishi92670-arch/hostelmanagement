import express from 'express';
import {
  getFees,
  createFee,
  recordPayment,
  getMyFees,
  getFeeById,
} from '../controllers/feeController.js';
import { protect, adminOnly, studentOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, adminOnly, getFees)
  .post(protect, adminOnly, createFee);

router.get('/my-fees', protect, studentOnly, getMyFees);
router.get('/:id', protect, getFeeById);
router.put('/:id/record-payment', protect, adminOnly, recordPayment);

export default router;
