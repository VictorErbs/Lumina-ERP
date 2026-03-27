import { Request, Response } from 'express';
import { prisma } from '../db.js';

export const listProducts = async (_req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      include: { supplier: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar produtos' });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { sku, name, description, price, stock, category, supplierId } = req.body;
    const product = await prisma.product.create({
      data: { sku, name, description, price, stock: stock || 0, category, supplierId }
    });
    res.status(201).json(product);
  } catch (error: any) {
    if (error.code === 'P2002') return res.status(400).json({ error: 'SKU já existe' });
    res.status(500).json({ error: 'Erro ao criar produto' });
  }
};

export const updateStock = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { type, quantity } = req.body; // type: "IN" | "OUT"

    const qty = parseInt(quantity as string);
    const productId = parseInt(id as string);

    const movement = await prisma.stockMovement.create({
      data: { type, quantity: qty, productId }
    });

    const increment = type === 'IN' ? qty : -qty;
    const product = await prisma.product.update({
      where: { id: productId },
      data: { stock: { increment } }
    });

    res.json({ product, movement });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar estoque' });
  }
};
