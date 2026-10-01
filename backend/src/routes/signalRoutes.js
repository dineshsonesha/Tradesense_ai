import express from 'express';
import {
  getSignal,
  getSignalHistory,
  saveSignal,
} from '../controllers/signalController.js';

const router = express.Router();

router.get('/history/:symbol', getSignalHistory);
router.get('/history', getSignalHistory);
router.post('/save', saveSignal);
router.get('/:symbol', getSignal);

export default router;
