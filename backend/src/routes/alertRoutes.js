import express from 'express';
import {
  getAlerts,
  createAlert,
  updateAlert,
  deleteAlert,
  getNotifications,
} from '../controllers/alertController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/notifications', getNotifications);

router.use(protect);
router.get('/', getAlerts);
router.post('/', createAlert);
router.put('/:id', updateAlert);
router.delete('/:id', deleteAlert);

export default router;
