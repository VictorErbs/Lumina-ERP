import { Router } from 'express';
import { listTransactions, createTransaction } from '../controllers/transactions.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { TransactionSchema } from '../schemas/validation.js';

const router = Router();

router.get('/', authMiddleware, listTransactions);
router.post('/', authMiddleware, validate(TransactionSchema), createTransaction);

export default router;
