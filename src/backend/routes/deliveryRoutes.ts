import { Router } from 'express';
import { DeliveryController } from '../controllers/DeliveryController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();
const deliveryController = new DeliveryController();

router.use(authMiddleware); 

router.get('/', deliveryController.getUserDeliveries);
router.post('/', deliveryController.createDelivery);

export default router;