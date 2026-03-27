import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { prisma } from './db.js';

// Import Routes
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/products.routes.js';
import transactionRoutes from './routes/transactions.routes.js';
import customerRoutes from './routes/customers.routes.js';
import orderRoutes from './routes/orders.routes.js';
import supplierRoutes from './routes/suppliers.routes.js';
import { getDashboardStats } from './controllers/dashboard.controller.js';
import { authMiddleware } from './middlewares/auth.middleware.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Public Routes
app.use('/api/auth', authRoutes);

// Protected Routes
app.use('/api/products', productRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/suppliers', supplierRoutes);

app.get('/api/dashboard/stats', authMiddleware, getDashboardStats);

// Rota de Health Check
app.get('/api/health', async (_req, res) => {
  try {
    // Testa a conexão com o banco
    await prisma.$queryRaw`SELECT 1`;
    res.json({ 
      status: 'ok', 
      message: '🚀 ERP Backend online e Banco de Dados conectado com sucesso!' 
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error', 
      message: 'Falha ao conectar no banco de dados' 
    });
  }
});

app.listen(port, () => {
  console.log('=================================');
  console.log(`🚀 Backend rodando na porta ${port}`);
  console.log('=================================');
});
