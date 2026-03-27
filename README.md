# 💎 Lumina ERP

Sistema de Gestão Empresarial (ERP) de alto desempenho com foco em estética premium e sincronização total de dados.

## 🚀 Funcionalidades Principais

- **Dashboard Real-Time:** Métricas de faturamento, vendas e estoque 100% integradas ao banco de dados.
- **Módulo CRM:** Gestão completa de clientes e histórico de pedidos.
- **Gestão de Estoque:** Controle de entradas/saídas, categorização de produtos e vínculo com fornecedores parceiros.
- **Módulo de Vendas:** Fluxo de checkout multi-etapas com revisão de pedido e atualização automática de estoque.
- **Financeiro:** Registro automático de receitas em cada venda e gestão manual de despesas/receitas.
- **Segurança Enterprise:** Proteção de rotas via JWT e validação rigorosa de dados com Zod + Prisma.

## 🛠️ Tecnologias Utilizadas

- **Frontend:** Vue 3, Vite, Tailwind CSS v4, Lucide Icons, Chart.js.
- **Backend:** Node.js (Express), TypeScript, Prisma ORM.
- **Banco de Dados:** SQLite (LiteDB).
- **Qualidade:** Pipeline de verificação de tipos (`check_pipeline.ts`).

## 📦 Como Rodar o Projeto

### Pré-requisitos
- Node.js v18+
- npm ou yarn

### 1. Clonar o Repositório
```bash
git clone https://github.com/VictorErbs/Lumina-ERP.git
cd Lumina-ERP
```

### 2. Configurar o Backend
```bash
cd backend
npm install
npx prisma db push
npm run dev
```

### 3. Configurar o Frontend
```bash
cd ../frontend
npm install
npm run dev
```

### 4. Acesso
- O sistema estará disponível em: `http://localhost:5173`
- **Usuário Admin padrão (Seed):** `victor.erbs@lumina.com` / `victor`

## 💎 Design System
O Lumina ERP utiliza um tema **Nightlight** customizado, com tons de ouro envelhecido e ônix, proporcionando uma experiência de luxo para a gestão do seu negócio.

---
Desenvolvido por **Antigravity AI** para **Victor Erbs**.
