import { Request, Response } from 'express';
import { prisma } from '../db.js';

export const listOrders = async (_req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        customer: true,
        items: { include: { product: true } }
      },
      orderBy: { date: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar pedidos' });
  }
};

export const createOrder = async (req: Request, res: Response) => {
  const { customerId, items } = req.body; // items: [{ productId, quantity }]

  try {
    // 1. Iniciar transação para garantir consistência
    const result = await prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const orderItemsData = [];

      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product || product.stock < item.quantity) {
          throw new Error(`Estoque insuficiente para o produto: ${product?.name || item.productId}`);
        }

        const price = product.price;
        totalAmount += price * item.quantity;

        // Atualizar estoque
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });

        // Registrar movimentação de estoque
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            type: 'OUT',
            quantity: item.quantity
          }
        });

        orderItemsData.push({
          productId: item.productId,
          quantity: item.quantity,
          price: price
        });
      }

      // Criar o pedido
      const order = await tx.order.create({
        data: {
          customerId,
          totalAmount,
          status: 'COMPLETED',
          items: {
            create: orderItemsData
          }
        },
        include: { items: true }
      });

      // Registrar como transação financeira (Receita)
      await tx.transaction.create({
        data: {
          type: 'INCOME',
          description: `Venda - Pedido #${order.id}`,
          amount: totalAmount,
          status: 'PAID'
        }
      });

      return order;
    });

    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Erro ao processar pedido' });
  }
};
