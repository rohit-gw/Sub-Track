import { Router } from 'express';
import {
  createSubscription,
  deleteSubscription,
  getSubscriptionById,
  getSubscriptionSummary,
  listSubscriptions,
  updateSubscription,
  updateSubscriptionStatus,
} from '../controllers/subscriptionController.js';
import {
  validateStatusPayload,
  validateSubscriptionPayload,
} from '../middleware/validateSubscription.js';

const router = Router();

router.get('/summary', getSubscriptionSummary);
router.get('/', listSubscriptions);
router.get('/:id', getSubscriptionById);
router.post('/', validateSubscriptionPayload, createSubscription);
router.put('/:id', validateSubscriptionPayload, updateSubscription);
router.patch('/:id/status', validateStatusPayload, updateSubscriptionStatus);
router.delete('/:id', deleteSubscription);

export default router;
