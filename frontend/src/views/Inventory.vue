<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Package, Plus, ArrowUpRight, ArrowDownLeft, Trash2, Loader2 } from 'lucide-vue-next';
import { api } from '../utils/api';
import Modal from '../components/Modal.vue';
import { formatCurrency } from '../utils/format';

const products = ref<any[]>([]);
const suppliers = ref<any[]>([]);
const isLoading = ref(false);
const showAddModal = ref(false);
const showMoveModal = ref(false);
const selectedProduct = ref<any>(null);

// Forms
const productForm = ref({ sku: '', name: '', description: '', price: 0, stock: 0, category: 'Geral', supplierId: null as number | null });
const moveForm = ref({ type: 'IN', quantity: 1 });

const fetchInitialData = async () => {
  isLoading.value = true;
  try {
    const [pRes, sRes] = await Promise.all([
      api.get('/products'),
      api.get('/suppliers')
    ]);
    products.value = pRes;
    suppliers.value = sRes;
  } catch (error) {
    console.error(error);
  } finally {
    isLoading.value = false;
  }
};

const handleAddProduct = async () => {
  try {
    await api.post('/products', productForm.value);
    showAddModal.value = false;
    fetchInitialData();
    productForm.value = { sku: '', name: '', description: '', price: 0, stock: 0, category: 'Geral', supplierId: null };
  } catch (error: any) {
    alert(error.message);
  }
};

const handleMoveStock = async () => {
  if (!selectedProduct.value) return;
  try {
    await api.post(`/products/${selectedProduct.value.id}/stock`, moveForm.value);
    showMoveModal.value = false;
    fetchInitialData();
  } catch (error: any) {
    alert(error.message);
  }
};

const openMoveModal = (product: any, type: 'IN' | 'OUT') => {
  selectedProduct.value = product;
  moveForm.value.type = type;
  showMoveModal.value = true;
};

onMounted(fetchInitialData);
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-10">
      <div>
        <h1 class="text-3xl font-bold mb-2">Estoque</h1>
        <p class="text-wood-400">Controle de entradas e saídas de mercadorias.</p>
      </div>
      <button 
        @click="showAddModal = true"
        class="bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold px-6 py-3 rounded-xl transition flex items-center space-x-2 shadow-lg shadow-nightlight/10"
      >
        <Plus :size="20" />
        <span>Novo Produto</span>
      </button>
    </div>

    <!-- Table -->
    <div class="bg-wood-900/40 border border-wood-800/50 rounded-3xl overflow-hidden backdrop-blur-md">
      <div v-if="isLoading" class="p-20 flex justify-center"><Loader2 class="animate-spin text-nightlight" :size="40" /></div>
      <table v-else class="w-full text-left">
        <thead>
          <tr class="bg-wood-800/30 border-b border-wood-800/50 text-wood-300">
            <th class="p-5 font-semibold text-sm">SKU</th>
            <th class="p-5 font-semibold text-sm">Produto / Categoria</th>
            <th class="p-5 font-semibold text-sm text-center">Fornecedor</th>
            <th class="p-5 font-semibold text-sm">Preço</th>
            <th class="p-5 font-semibold text-sm text-center">Saldo</th>
            <th class="p-5 font-semibold text-sm text-right">Movimentar</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-wood-800/50">
          <tr v-for="product in products" :key="product.id" class="hover:bg-wood-800/20 transition">
            <td class="p-5 font-mono text-xs text-nightlight">{{ product.sku }}</td>
            <td class="p-5">
              <div class="font-bold">{{ product.name }}</div>
              <div class="flex items-center space-x-2">
                <span class="text-[10px] bg-wood-800 text-wood-400 px-1.5 py-0.5 rounded uppercase tracking-tighter">{{ product.category || 'Geral' }}</span>
                <span class="text-xs text-wood-400">{{ product.description }}</span>
              </div>
            </td>
            <td class="p-5 text-center text-xs text-wood-400">
              {{ product.supplier?.name || '-' }}
            </td>
            <td class="p-5 text-sm">{{ formatCurrency(product.price) }}</td>
            <td class="p-5 text-center">
              <span 
                class="px-3 py-1 rounded-full text-xs font-bold border"
                :class="product.stock > 10 ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'"
              >
                {{ product.stock }} un
              </span>
            </td>
            <td class="p-5 text-right space-x-2">
              <button @click="openMoveModal(product, 'IN')" class="p-2.5 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-xl transition" title="Entrada">
                <ArrowUpRight :size="18" />
              </button>
              <button @click="openMoveModal(product, 'OUT')" class="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition" title="Saída">
                <ArrowDownLeft :size="18" />
              </button>
            </td>
          </tr>
          <tr v-if="products.length === 0 && !isLoading">
            <td colspan="5" class="p-20 text-center">
              <Package :size="48" class="mx-auto text-wood-700 mb-4" />
              <div class="text-wood-400">Nenhum produto cadastrado ainda.</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modals -->
    <Modal :show="showAddModal" title="Novo Produto" @close="showAddModal = false">
      <form @submit.prevent="handleAddProduct" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">SKU</label>
            <input v-model="productForm.sku" required class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="EXP-001">
          </div>
          <div>
            <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Nome</label>
            <input v-model="productForm.name" required class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="Nome do produto">
          </div>
        </div>
        <div>
          <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Descrição</label>
          <textarea v-model="productForm.description" class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2 outline-none focus:border-nightlight transition" rows="1"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Categoria</label>
            <input v-model="productForm.category" class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="Ex: Bebidas, Limpeza">
          </div>
          <div>
            <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Fornecedor</label>
            <select v-model="productForm.supplierId" class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition">
              <option :value="null">Nenhum</option>
              <option v-for="s in suppliers" :key="s.id" :value="s.id">{{ s.name }}</option>
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Preço (R$)</label>
            <input v-model.number="productForm.price" type="number" step="0.01" required class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="0,00">
          </div>
          <div>
            <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Estoque Inicial</label>
            <input v-model.number="productForm.stock" type="number" class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition">
          </div>
        </div>
        <button type="submit" class="w-full bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold py-3.5 rounded-xl transition shadow-lg mt-4">
          Salvar Produto
        </button>
      </form>
    </Modal>

    <Modal :show="showMoveModal" :title="`Movimentação - ${selectedProduct?.name}`" @close="showMoveModal = false">
      <form @submit.prevent="handleMoveStock" class="space-y-6">
        <div class="p-6 bg-wood-950 rounded-2xl border border-wood-800 flex items-center justify-between">
          <div>
            <div class="text-xs font-bold text-wood-400 uppercase tracking-widest mb-1">Saldo Atual</div>
            <div class="text-2xl font-bold text-nightlight">{{ selectedProduct?.stock }} un</div>
          </div>
          <div :class="moveForm.type === 'IN' ? 'text-green-400' : 'text-red-400'">
            <ArrowUpRight v-if="moveForm.type === 'IN'" :size="40" />
            <ArrowDownLeft v-else :size="40" />
          </div>
        </div>
        
        <div>
          <label class="block text-xs font-bold text-wood-400 mb-2 uppercase tracking-wider">Quantidade</label>
          <input v-model.number="moveForm.quantity" type="number" min="1" required class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-3 text-2xl font-bold text-center outline-none focus:border-nightlight transition">
        </div>

        <button 
          type="submit" 
          :class="moveForm.type === 'IN' ? 'bg-green-500 hover:bg-green-400' : 'bg-red-500 hover:bg-red-400'"
          class="w-full text-wood-950 font-bold py-4 rounded-xl transition shadow-lg"
        >
          Confirmar {{ moveForm.type === 'IN' ? 'Entrada' : 'Saída' }}
        </button>
      </form>
    </Modal>
  </div>
</template>
