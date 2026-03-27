import { Request, Response } from 'express';
import { prisma } from '../db.js';

export const listCustomers = async (_req: Request, res: Response) => {
  try {
    const customers = await prisma.customer.findMany({ orderBy: { name: 'asc' } });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar clientes' });
  }
};

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const { name, email, phone } = req.body;
    if (!name) return res.status(400).json({ error: 'Nome é obrigatório' });

    const customer = await prisma.customer.create({
      data: { name, email, phone }
    });
    res.status(201).json(customer);
  } catch (error: any) {
    if (error.code === 'P2002') return res.status(400).json({ error: 'E-mail já cadastrado' });
    res.status(500).json({ error: 'Erro ao criar cliente' });
  }
};

export const deleteCustomer = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    await prisma.customer.delete({ where: { id } });
    res.json({ message: 'Cliente removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover cliente' });
  }
};
