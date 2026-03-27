import { Router } from 'express';
import { listProducts, createProduct, updateStock } from '../controllers/products.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { ProductSchema } from '../schemas/validation.js';

const router = Router();

router.get('/', authMiddleware, listProducts);
router.post('/', authMiddleware, validate(ProductSchema), createProduct);
router.post('/:id/stock', authMiddleware, updateStock);

export default router;
