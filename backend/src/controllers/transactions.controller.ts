import { Request, Response } from 'express';
import { prisma } from '../db.js';

export const listTransactions = async (_req: Request, res: Response) => {
  try {
    const transactions = await prisma.transaction.findMany({
      orderBy: { date: 'desc' }
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar transações' });
  }
};

export const createTransaction = async (req: Request, res: Response) => {
  try {
    const { type, description, amount, status } = req.body;
    const transaction = await prisma.transaction.create({
      data: { type, description, amount, status: status || 'PAID' }
    });
    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar transação' });
  }
};
