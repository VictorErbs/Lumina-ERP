import { Router } from 'express';
import { listCustomers, createCustomer, deleteCustomer } from '../controllers/customers.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { CustomerSchema } from '../schemas/validation.js';

const router = Router();

router.get('/', authMiddleware, listCustomers);
router.post('/', authMiddleware, validate(CustomerSchema), createCustomer);
router.delete('/:id', authMiddleware, deleteCustomer);

export default router;
