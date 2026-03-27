import { Router } from 'express';
import { listOrders, createOrder } from '../controllers/orders.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', authMiddleware, listOrders);
router.post('/', authMiddleware, createOrder);

export default router;
