import { prisma } from './src/db.js';
import bcrypt from 'bcrypt';

async function main() {
  console.log('🌱 Semeando banco de dados...');

  // 1. Criar Usuário Admin
  const adminPassword = await bcrypt.hash('123456', 10);
  await prisma.user.upsert({
    where: { email: 'admin@lumina.com' },
    update: {},
    create: {
      name: 'Admin Victor',
      email: 'admin@lumina.com',
      password: adminPassword,
    },
  });

  // 2. Criar Produtos Exemplo
  await prisma.product.createMany({
    data: [
      { sku: 'MESA-001', name: 'Mesa de Escritório Wood', description: 'Mesa premium em carvalho', price: 1200.00, stock: 15 },
      { sku: 'CAD-004', name: 'Cadeira Ergonômica Light', description: 'Cadeira com suporte lombar', price: 850.00, stock: 4 },
      { sku: 'LUM-099', name: 'Luminária Glow', description: 'Luminária LED para mesa', price: 299.00, stock: 50 },
    ],
  });

  // 3. Criar Transações Exemplo
  await prisma.transaction.createMany({
    data: [
      { type: 'INCOME', description: 'Venda de Mesas Pack', amount: 5000.00, status: 'PAID' },
      { type: 'EXPENSE', description: 'Conta de Energia', amount: 450.00, status: 'PAID' },
      { type: 'EXPENSE', description: 'Aluguel Galpão', amount: 2500.00, status: 'PENDING' },
    ],
  });

  console.log('✅ Banco semeado com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
