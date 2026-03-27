import { z } from 'zod';

export const ProductSchema = z.object({
  sku: z.string().min(3),
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.number().positive(),
  stock: z.number().int().nonnegative().optional()
});

export const CustomerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable()
});

export const OrderSchema = z.object({
  customerId: z.number().int(),
  items: z.array(z.object({
    productId: z.number().int(),
    quantity: z.number().int().positive()
  })).min(1)
});

export const TransactionSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  description: z.string().min(3),
  amount: z.number().positive(),
  status: z.enum(['PENDING', 'PAID']).optional()
});
