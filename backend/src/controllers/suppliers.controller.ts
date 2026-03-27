import { Request, Response } from 'express';
import { prisma } from '../db.js';

export const listSuppliers = async (_req: Request, res: Response) => {
  try {
    const suppliers = await prisma.supplier.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' }
    });
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar fornecedores' });
  }
};

export const createSupplier = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, address } = req.body;
    const supplier = await prisma.supplier.create({
      data: { name, email, phone, address }
    });
    res.status(201).json(supplier);
  } catch (error: any) {
    if (error.code === 'P2002') return res.status(400).json({ error: 'E-mail de fornecedor já existe' });
    res.status(500).json({ error: 'Erro ao criar fornecedor' });
  }
};

export const deleteSupplier = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.supplier.delete({ where: { id: parseInt(id as string) } });
    res.json({ message: 'Fornecedor removido' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover fornecedor' });
  }
};
