<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { ShoppingCart, Plus, Loader2, Search, Trash2, CheckCircle2 } from 'lucide-vue-next';
import { api } from '../utils/api';
import Modal from '../components/Modal.vue';
import { formatCurrency } from '../utils/format';

const orders = ref<any[]>([]);
const customers = ref<any[]>([]);
const products = ref<any[]>([]);
const isLoading = ref(false);
const showModal = ref(false);
const step = ref(1); // 1: Customer, 2: Products, 3: Review

// New Order State
const newOrder = ref({
  customerId: null as number | null,
  items: [] as { productId: number; name: string; price: number; quantity: number }[]
});

const searchQuery = ref('');
const productSearchQuery = ref('');

const fetchInitialData = async () => {
  isLoading.value = true;
  try {
    const [ordersRes, customersRes, productsRes] = await Promise.all([
      api.get('/orders'),
      api.get('/customers'),
      api.get('/products')
    ]);
    orders.value = ordersRes;
    customers.value = customersRes;
    products.value = productsRes;
  } catch (error) {
    console.error(error);
  } finally {
    isLoading.value = false;
  }
};

const filteredCustomers = computed(() => 
  customers.value.filter(c => c.name.toLowerCase().includes(searchQuery.value.toLowerCase()))
);

const filteredProducts = computed(() => 
  products.value.filter(p => 
    p.name.toLowerCase().includes(productSearchQuery.value.toLowerCase()) || 
    p.sku.toLowerCase().includes(productSearchQuery.value.toLowerCase())
  )
);

const totalOrder = computed(() => 
  newOrder.value.items.reduce((acc, item) => acc + (item.price * item.quantity), 0)
);

const addToOrder = (product: any) => {
  const existing = newOrder.value.items.find(i => i.productId === product.id);
  if (existing) {
    if (existing.quantity < product.stock) {
      existing.quantity++;
    }
  } else if (product.stock > 0) {
    newOrder.value.items.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1
    });
  }
};

const removeFromOrder = (productId: number) => {
  newOrder.value.items = newOrder.value.items.filter(i => i.productId !== productId);
};

const handleCreateOrder = async () => {
  try {
    await api.post('/orders', {
      customerId: newOrder.value.customerId,
      items: newOrder.value.items.map(i => ({ productId: i.productId, quantity: i.quantity }))
    });
    showModal.value = false;
    fetchInitialData();
    // Reset
    newOrder.value = { customerId: null, items: [] };
    step.value = 1;
  } catch (error: any) {
    alert(error.message);
  }
};

const getStatusClass = (status: string) => {
  switch (status) {
    case 'COMPLETED': return 'bg-green-500/10 text-green-400 border-green-500/20';
    case 'PENDING': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
    case 'CANCELLED': return 'bg-red-500/10 text-red-400 border-red-500/20';
    default: return 'bg-wood-800 text-wood-400';
  }
};

onMounted(fetchInitialData);
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-10">
      <div>
        <h1 class="text-3xl font-bold mb-2">Vendas/Pedidos</h1>
        <p class="text-wood-400">Gerenciamento de vendas e histórico de faturamento.</p>
      </div>
      <button 
        @click="showModal = true"
        class="bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold px-6 py-3 rounded-xl transition flex items-center space-x-2 shadow-lg shadow-nightlight/10"
      >
        <Plus :size="20" />
        <span>Nova Venda</span>
      </button>
    </div>

    <!-- Table -->
    <div class="bg-wood-900/40 border border-wood-800/50 rounded-3xl overflow-hidden backdrop-blur-md">
      <div v-if="isLoading" class="p-20 flex justify-center"><Loader2 class="animate-spin text-nightlight" :size="40" /></div>
      <table v-else class="w-full text-left">
        <thead>
          <tr class="bg-wood-800/30 border-b border-wood-800/50 text-wood-300">
            <th class="p-5 font-semibold text-sm">Pedido</th>
            <th class="p-5 font-semibold text-sm">Cliente</th>
            <th class="p-5 font-semibold text-sm text-center">Status</th>
            <th class="p-5 font-semibold text-sm text-right">Total</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-wood-800/50">
          <tr v-for="order in orders" :key="order.id" class="hover:bg-wood-800/20 transition">
            <td class="p-5">
              <div class="font-bold">#{{ order.id }}</div>
              <div class="text-[10px] text-wood-400 uppercase tracking-widest">{{ new Date(order.date).toLocaleString('pt-BR') }}</div>
            </td>
            <td class="p-5 font-medium text-wood-50">{{ order.customer?.name || 'Cliente Excluído' }}</td>
            <td class="p-5 text-center">
              <span 
                class="px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-widest"
                :class="getStatusClass(order.status)"
              >
                {{ order.status }}
              </span>
            </td>
            <td class="p-5 text-right font-bold text-nightlight">
              {{ formatCurrency(order.totalAmount) }}
            </td>
          </tr>
          <tr v-if="orders.length === 0 && !isLoading">
            <td colspan="4" class="p-20 text-center">
              <ShoppingCart :size="48" class="mx-auto text-wood-700 mb-4" />
              <div class="text-wood-400">Nenhum pedido realizado ainda.</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Multi-Step Modal -->
    <Modal :show="showModal" title="Nova Venda" @close="showModal = false">
      <!-- Step 1: Select Customer -->
      <div v-if="step === 1" class="space-y-4">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-wood-500" :size="18" />
          <input v-model="searchQuery" class="w-full bg-wood-950 border border-wood-800 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="Socio ou nome do cliente...">
        </div>
        <div class="max-h-60 overflow-y-auto space-y-2 pr-2">
          <button 
            v-for="c in filteredCustomers" :key="c.id"
            @click="newOrder.customerId = c.id; step = 2"
            class="w-full p-4 bg-wood-950 hover:bg-wood-800 border border-wood-800 rounded-xl text-left transition flex items-center justify-between group"
          >
            <span class="font-bold">{{ c.name }}</span>
            <CheckCircle2 v-if="newOrder.customerId === c.id" class="text-nightlight" :size="18" />
          </button>
        </div>
      </div>

      <!-- Step 2: Add Products -->
      <div v-else-if="step === 2" class="space-y-6">
        <div class="flex items-center justify-between">
          <div class="text-xs font-bold text-wood-400 uppercase tracking-widest">Adicionar Itens</div>
          <button @click="step = 1" class="text-xs text-nightlight hover:underline">Alterar Cliente</button>
        </div>
        
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-wood-500" :size="18" />
          <input v-model="productSearchQuery" class="w-full bg-wood-950 border border-wood-800 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="SKU ou nome do produto...">
        </div>

        <div class="max-h-48 overflow-y-auto space-y-2 pr-2">
          <div 
            v-for="p in filteredProducts" :key="p.id"
            class="p-3 bg-wood-950 border border-wood-800 rounded-xl flex items-center justify-between"
          >
            <div>
              <div class="font-bold text-sm">{{ p.name }}</div>
              <div class="text-[10px] text-wood-400">{{ formatCurrency(p.price) }} | Estoque: {{ p.stock }}</div>
            </div>
            <button 
              @click="addToOrder(p)" 
              :disabled="p.stock <= 0"
              class="p-1.5 bg-nightlight text-wood-950 rounded-lg hover:bg-nightlight-light transition disabled:opacity-30"
            >
              <Plus :size="16" />
            </button>
          </div>
        </div>

        <!-- Cart View -->
        <div class="border-t border-wood-800 pt-4">
          <div class="text-xs font-bold text-wood-400 uppercase tracking-widest mb-3">Carrinho</div>
          <div class="space-y-2">
            <div v-for="item in newOrder.items" :key="item.productId" class="flex items-center justify-between p-2 bg-nightlight/5 rounded-lg border border-nightlight/10">
              <div class="text-sm">
                <span class="font-bold">{{ item.quantity }}x</span> {{ item.name }}
              </div>
              <div class="flex items-center space-x-3">
                <span class="font-bold text-nightlight">{{ formatCurrency(item.price * item.quantity) }}</span>
                <button @click="removeFromOrder(item.productId)" class="text-red-400 hover:text-red-300"><Trash2 :size="14"/></button>
              </div>
            </div>
          </div>
        </div>

        <button 
          @click="step = 3" 
          :disabled="newOrder.items.length === 0"
          class="w-full bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold py-3.5 rounded-xl transition shadow-lg disabled:opacity-50"
        >
          Revisar Pedido
        </button>
      </div>

      <!-- Step 3: Review -->
      <div v-else-if="step === 3" class="space-y-6">
        <div class="p-6 bg-wood-950 rounded-2xl border border-wood-800 text-center">
          <div class="text-xs font-bold text-wood-400 uppercase tracking-widest mb-2">Total do Pedido</div>
          <div class="text-4xl font-bold text-nightlight">{{ formatCurrency(totalOrder) }}</div>
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between text-sm">
            <span class="text-wood-400">Cliente:</span>
            <span class="font-bold text-wood-50">{{ customers.find(c => c.id === newOrder.customerId)?.name }}</span>
          </div>
          <div class="flex items-center justify-between text-sm">
            <span class="text-wood-400">Itens:</span>
            <span class="font-bold text-wood-50">{{ newOrder.items.length }} produtos</span>
          </div>
        </div>

        <div class="flex space-x-3">
          <button @click="step = 2" class="flex-1 border border-wood-700 hover:bg-wood-800 font-bold py-3.5 rounded-xl transition">Voltar</button>
          <button @click="handleCreateOrder" class="flex-2 bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold py-3.5 rounded-xl transition shadow-lg">Confirmar Venda</button>
        </div>
      </div>
    </Modal>
  </div>
</template>
