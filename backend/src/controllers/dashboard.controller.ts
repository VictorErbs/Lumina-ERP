import { Request, Response } from 'express';
import { prisma } from '../db.js';

export const getDashboardStats = async (_req: Request, res: Response) => {
  try {
    const productsCount = await prisma.product.count();
    const customersCount = await prisma.customer.count();
    const ordersCount = await prisma.order.count();
    
    // Aggregating monthly sales (Last 6 months)
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const transactions = await prisma.transaction.findMany({
      where: {
        date: { gte: sixMonthsAgo },
        type: 'INCOME'
      },
      orderBy: { date: 'asc' }
    });

    const monthlyData: Record<string, number> = {};
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    
    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthlyData[`${months[d.getMonth()]}`] = 0;
    }

    transactions.forEach(t => {
      const m = months[new Date(t.date).getMonth()];
      if (monthlyData[m] !== undefined) {
        monthlyData[m] += t.amount;
      }
    });

    const totalProfit = transactions.reduce((acc, t) => acc + t.amount, 0);

    res.json({
      metrics: {
        totalInventory: (await prisma.product.aggregate({ _sum: { stock: true } }))._sum.stock || 0,
        totalCustomers: customersCount,
        totalSales: ordersCount,
        monthlyProfit: totalProfit
      },
      chartData: {
        labels: Object.keys(monthlyData),
        data: Object.values(monthlyData)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao processar estatísticas' });
  }
};
