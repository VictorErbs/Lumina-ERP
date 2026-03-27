<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Truck, Plus, Trash2, Mail, Phone, MapPin, Loader2 } from 'lucide-vue-next';
import { api } from '../utils/api';
import Modal from '../components/Modal.vue';

const suppliers = ref<any[]>([]);
const isLoading = ref(false);
const showModal = ref(false);

const form = ref({
  name: '',
  email: '',
  phone: '',
  address: ''
});

const fetchSuppliers = async () => {
  isLoading.value = true;
  try {
    suppliers.value = await api.get('/suppliers');
  } catch (error) {
    console.error(error);
  } finally {
    isLoading.value = false;
  }
};

const handleAddSupplier = async () => {
  try {
    await api.post('/suppliers', form.value);
    showModal.value = false;
    fetchSuppliers();
    form.value = { name: '', email: '', phone: '', address: '' };
  } catch (error: any) {
    alert(error.message);
  }
};

const deleteSupplier = async (id: number) => {
  if (!confirm('Deseja remover este fornecedor?')) return;
  try {
    await api.delete(`/suppliers/${id}`);
    fetchSuppliers();
  } catch (error) {
    alert('Erro ao remover fornecedor');
  }
};

onMounted(fetchSuppliers);
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-10">
      <div>
        <h1 class="text-3xl font-bold mb-2">Fornecedores</h1>
        <p class="text-wood-400">Gestão de parceiros e suprimentos.</p>
      </div>
      <button 
        @click="showModal = true"
        class="bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold px-6 py-3 rounded-xl transition flex items-center space-x-2 shadow-lg shadow-nightlight/10"
      >
        <Plus :size="20" />
        <span>Novo Fornecedor</span>
      </button>
    </div>

    <div class="bg-wood-900/40 border border-wood-800/50 rounded-3xl overflow-hidden backdrop-blur-md">
      <div v-if="isLoading" class="p-20 flex justify-center"><Loader2 class="animate-spin text-nightlight" :size="40" /></div>
      <table v-else class="w-full text-left">
        <thead>
          <tr class="bg-wood-800/30 border-b border-wood-800/50 text-wood-300">
            <th class="p-5 font-semibold text-sm">Fornecedor</th>
            <th class="p-5 font-semibold text-sm">Contato</th>
            <th class="p-5 font-semibold text-sm">Produtos</th>
            <th class="p-5 font-semibold text-sm text-right">Ações</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-wood-800/50">
          <tr v-for="s in suppliers" :key="s.id" class="hover:bg-wood-800/20 transition">
            <td class="p-5">
              <div class="font-bold text-lg text-wood-50">{{ s.name }}</div>
              <div v-if="s.address" class="flex items-center text-[10px] text-wood-500 mt-1 uppercase tracking-widest">
                <MapPin :size="10" class="mr-1" /> {{ s.address }}
              </div>
            </td>
            <td class="p-5">
              <div class="flex flex-col space-y-1">
                <div v-if="s.email" class="flex items-center text-xs text-wood-400">
                  <Mail :size="12" class="mr-2 text-nightlight/50" /> {{ s.email }}
                </div>
                <div v-if="s.phone" class="flex items-center text-xs text-wood-400">
                  <Phone :size="12" class="mr-2 text-nightlight/50" /> {{ s.phone }}
                </div>
              </div>
            </td>
            <td class="p-5">
              <span class="px-3 py-1 bg-wood-800 rounded-full text-xs font-bold text-wood-300">
                {{ s._count?.products || 0 }} itens
              </span>
            </td>
            <td class="p-5 text-right">
              <button @click="deleteSupplier(s.id)" class="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition">
                <Trash2 :size="18" />
              </button>
            </td>
          </tr>
          <tr v-if="suppliers.length === 0 && !isLoading">
            <td colspan="4" class="p-20 text-center">
              <Truck :size="48" class="mx-auto text-wood-700 mb-4" />
              <div class="text-wood-400">Nenhum fornecedor cadastrado.</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <Modal :show="showModal" title="Novo Fornecedor" @close="showModal = false">
      <form @submit.prevent="handleAddSupplier" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Nome da Empresa / Parceiro</label>
          <input v-model="form.name" required class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-3 outline-none focus:border-nightlight transition" placeholder="Ex: Tech Solutions Ltda">
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">E-mail</label>
            <input v-model="form.email" type="email" class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="vendas@fornecedor.com">
          </div>
          <div>
            <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Telefone</label>
            <input v-model="form.phone" class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="(00) 00000-0000">
          </div>
        </div>
        <div>
          <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Endereço / Cidade</label>
          <input v-model="form.address" class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="Rua exemplo, 123 - Cidade/UF">
        </div>
        <button type="submit" class="w-full bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold py-4 rounded-xl transition shadow-lg mt-4">
          Salvar Fornecedor
        </button>
      </form>
    </Modal>
  </div>
</template>
