<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Users, Plus, Trash2, Mail, Phone, Loader2 } from 'lucide-vue-next';
import { api } from '../utils/api';
import Modal from '../components/Modal.vue';

const customers = ref<any[]>([]);
const isLoading = ref(false);
const showModal = ref(false);

const form = ref({
  name: '',
  email: '',
  phone: ''
});

const fetchCustomers = async () => {
  isLoading.value = true;
  try {
    customers.value = await api.get('/customers');
  } catch (error) {
    console.error(error);
  } finally {
    isLoading.value = false;
  }
};

const handleAddCustomer = async () => {
  try {
    await api.post('/customers', form.value);
    showModal.value = false;
    fetchCustomers();
    form.value = { name: '', email: '', phone: '' };
  } catch (error: any) {
    alert(error.message);
  }
};

const deleteCustomer = async (id: number) => {
  if (!confirm('Deseja remover este cliente?')) return;
  try {
    await api.delete(`/customers/${id}`);
    fetchCustomers();
  } catch (error) {
    alert('Erro ao remover cliente');
  }
};

onMounted(fetchCustomers);
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-10">
      <div>
        <h1 class="text-3xl font-bold mb-2">Clientes</h1>
        <p class="text-wood-400">Gerenciamento da carteira de clientes (CRM).</p>
      </div>
      <button 
        @click="showModal = true"
        class="bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold px-6 py-3 rounded-xl transition flex items-center space-x-2 shadow-lg shadow-nightlight/10"
      >
        <Plus :size="20" />
        <span>Novo Cliente</span>
      </button>
    </div>

    <!-- Table -->
    <div class="bg-wood-900/40 border border-wood-800/50 rounded-3xl overflow-hidden backdrop-blur-md">
      <div v-if="isLoading" class="p-20 flex justify-center"><Loader2 class="animate-spin text-nightlight" :size="40" /></div>
      <table v-else class="w-full text-left">
        <thead>
          <tr class="bg-wood-800/30 border-b border-wood-800/50 text-wood-300">
            <th class="p-5 font-semibold text-sm">Nome</th>
            <th class="p-5 font-semibold text-sm">Contato</th>
            <th class="p-5 font-semibold text-sm">Desde</th>
            <th class="p-5 font-semibold text-sm text-right">Ações</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-wood-800/50">
          <tr v-for="customer in customers" :key="customer.id" class="hover:bg-wood-800/20 transition">
            <td class="p-5">
              <div class="font-bold text-lg text-wood-50">{{ customer.name }}</div>
            </td>
            <td class="p-5">
              <div class="flex flex-col space-y-1">
                <div v-if="customer.email" class="flex items-center text-xs text-wood-400">
                  <Mail :size="12" class="mr-2 text-nightlight/50" /> {{ customer.email }}
                </div>
                <div v-if="customer.phone" class="flex items-center text-xs text-wood-400">
                  <Phone :size="12" class="mr-2 text-nightlight/50" /> {{ customer.phone }}
                </div>
              </div>
            </td>
            <td class="p-5 text-sm text-wood-400 uppercase tracking-wider text-[10px] font-bold">
              {{ new Date(customer.createdAt).toLocaleDateString('pt-BR') }}
            </td>
            <td class="p-5 text-right">
              <button @click="deleteCustomer(customer.id)" class="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl transition" title="Remover">
                <Trash2 :size="18" />
              </button>
            </td>
          </tr>
          <tr v-if="customers.length === 0 && !isLoading">
            <td colspan="4" class="p-20 text-center">
              <Users :size="48" class="mx-auto text-wood-700 mb-4" />
              <div class="text-wood-400">Nenhum cliente cadastrado ainda.</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <Modal :show="showModal" title="Novo Cliente" @close="showModal = false">
      <form @submit.prevent="handleAddCustomer" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Nome Completo</label>
          <input v-model="form.name" required class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="Ex: Victor Erbs">
        </div>

        <div>
          <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">E-mail</label>
          <input v-model="form.email" type="email" class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="contato@empresa.com">
        </div>

        <div>
          <label class="block text-xs font-bold text-wood-400 mb-1.5 uppercase tracking-wider">Telefone / WhatsApp</label>
          <input v-model="form.phone" class="w-full bg-wood-950 border border-wood-800 rounded-xl px-4 py-2.5 outline-none focus:border-nightlight transition" placeholder="(00) 00000-0000">
        </div>

        <button type="submit" class="w-full bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold py-3.5 rounded-xl transition shadow-lg mt-4">
          Salvar Cliente
        </button>
      </form>
    </Modal>
  </div>
</template>
