import { Router } from 'express';
import { listSuppliers, createSupplier, deleteSupplier } from '../controllers/suppliers.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', authMiddleware, listSuppliers);
router.post('/', authMiddleware, createSupplier);
router.delete('/:id', authMiddleware, deleteSupplier);

export default router;
