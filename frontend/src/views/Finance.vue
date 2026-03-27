<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { TrendingUp, TrendingDown, DollarSign, Plus, Loader2, Calendar } from 'lucide-vue-next';
import { api } from '../utils/api';
import Modal from '../components/Modal.vue';
import { formatCurrency } from '../utils/format';

const transactions = ref<any[]>([]);
const isLoading = ref(false);
const showModal = ref(false);

const form = ref({
  type: 'INCOME',
  description: '',
  amount: 0,
  status: 'PAID'
});

const fetchTransactions = async () => {
  isLoading.value = true;
  try {
    transactions.value = await api.get('/transactions');
  } catch (error) {
    console.error(error);
  } finally {
    isLoading.value = false;
  }
};

const totals = computed(() => {
  const income = transactions.value
    .filter(t => t.type === 'INCOME')
    .reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions.value
    .filter(t => t.type === 'EXPENSE')
    .reduce((acc, t) => acc + t.amount, 0);
  return { income, expense, balance: income - expense };
});

const handleAddTransaction = async () => {
  try {
    await api.post('/transactions', form.value);
    showModal.value = false;
    fetchTransactions();
    form.value = { type: 'INCOME', description: '', amount: 0, status: 'PAID' };
  } catch (error: any) {
    alert(error.message);
  }
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

onMounted(fetchTransactions);
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-10">
      <div>
        <h1 class="text-3xl font-bold mb-2">Financeiro</h1>
        <p class="text-wood-400">Gestão de fluxo de caixa e transações.</p>
      </div>
      <button 
        @click="showModal = true"
        class="bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold px-6 py-3 rounded-xl transition flex items-center space-x-2 shadow-lg shadow-nightlight/10"
      >
        <Plus :size="20" />
        <span>Nova Transação</span>
      </button>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
      <div class="bg-wood-900/40 border border-wood-800/50 p-6 rounded-3xl">
        <div class="text-wood-400 text-xs font-bold uppercase tracking-widest mb-2">Saldo Geral</div>
        <div class="text-3xl font-bold text-nightlight">{{ formatCurrency(totals.balance) }}</div>
      </div>
      <div class="bg-wood-900/40 border border-wood-800/50 p-6 rounded-3xl">
        <div class="text-wood-400 text-xs font-bold uppercase tracking-widest mb-2">Receitas</div>
        <div class="text-3xl font-bold text-green-400 flex items-center">
          <TrendingUp :size="24" class="mr-2" /> {{ formatCurrency(totals.income) }}
        </div>
      </div>
      <div class="bg-wood-900/40 border border-wood-800/50 p-6 rounded-3xl">
        <div class="text-wood-400 text-xs font-bold uppercase tracking-widest mb-2">Despesas</div>
        <div class="text-3xl font-bold text-red-400 flex items-center">
          <TrendingDown :size="24" class="mr-2" /> R$ {{ totals.expense.toFixed(2) }}
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-wood-900/40 border border-wood-800/50 rounded-3xl overflow-hidden backdrop-blur-md">
      <div v-if="isLoading" class="p-20 flex justify-center"><Loader2 class="animate-spin text-nightlight" :size="40" /></div>
      <table v-else class="w-full text-left">
        <thead>
          <tr class="bg-wood-800/30 border-b border-wood-800/50 text-wood-300">
            <th class="p-5 font-semibold text-sm">Data</th>
            <th class="p-5 font-semibold text-sm">Descrição</th>
            <th class="p-5 font-semibold text-sm">Status</th>
            <th class="p-5 font-semibold text-sm text-right">Valor</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-wood-800/50">
          <tr v-for="t in transactions" :key="t.id" class="hover:bg-wood-800/20 transition">
            <td class="p-5 text-sm text-wood-400">
              <div class="flex items-center"><Calendar :size="14" class="mr-2" /> {{ formatDate(t.date) }}</div>
            </td>
            <td class="p-5 font-medium">{{ t.description }}</td>
            <td class="p-5">
              <span class="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border border-current opacity-70">
                {{ t.status }}
              </span>
            </td>
            <td class="p-5 text-right font-bold" :class="t.type === 'INCOME' ? 'text-green-400' : 'text-red-400'">
              {{ t.type === 'INCOME' ? '+' : '-' }} R$ {{ t.amount.toFixed(2) }}
            </td>
          </tr>
          <tr v-if="transactions.length === 0 && !isLoading">
            <td colspan="4" class="p-20 text-center">
              <DollarSign :size="48" class="mx-auto text-wood-700 mb-4" />
              <div class="text-wood-400">Nenhuma transação registrada.</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <Modal :show="showModal" title="Nova Transação" @close="showModal = false">
      <form @submit.prevent="handleAddTransaction" class="space-y-4">
        <div class="flex p-1 bg-wood-950 rounded-xl border border-wood-800">
          <button 
            type="button" 
            @click="form.type = 'INCOME'"
            :class="form.type === 'INCOME' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'text-wood-500'"
            class="flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition border border-transparent"
          >
            Receita
          </button>
          <button 
            type="button" 
            @click="form.type = 'EXPENSE'"
            :class="form.type === 'EXPENSE' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'text-wood-500'"
            class="flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition border border-transparent"
          >
            Despesa
          </button>
        </div>

        <div>
          <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Descrição</label>
          <input v-model="form.description" required class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="Ex: Venda de produto, Aluguel, etc">
        </div>

        <div>
          <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Valor (R$)</label>
          <input v-model.number="form.amount" type="number" step="0.01" required class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition text-xl font-bold">
        </div>

        <div>
          <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Status</label>
          <select v-model="form.status" class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition">
            <option value="PAID">Pago / Recebido</option>
            <option value="PENDING">Pendente</option>
          </select>
        </div>

        <button type="submit" class="w-full bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold py-3.5 rounded-xl transition shadow-lg mt-4">
          Registrar Transação
        </button>
      </form>
    </Modal>
  </div>
</template>
