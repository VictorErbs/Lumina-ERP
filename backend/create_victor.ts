import { prisma } from './src/db.js';
import bcrypt from 'bcrypt';

async function createVictor() {
  const hashedPassword = await bcrypt.hash('victor', 10);
  await prisma.user.upsert({
    where: { email: 'victor.erbs@lumina.com' }, // Usando um padrão de email para o login
    update: { password: hashedPassword },
    create: {
      name: 'Victor Erbs',
      email: 'victor.erbs@lumina.com',
      password: hashedPassword
    }
  });
  console.log('✅ Usuário victor.erbs criado com sucesso!');
  console.log('📧 Login: victor.erbs@lumina.com');
  console.log('🔑 Senha: victor');
}

createVictor()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
