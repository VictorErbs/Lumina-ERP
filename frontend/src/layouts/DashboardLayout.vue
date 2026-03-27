<script setup lang="ts">
import { ref } from 'vue';
import { 
  LayoutDashboard, 
  Package, 
  CircleDollarSign, 
  LogOut,
  Menu,
  X,
  Users,
  ShoppingCart
} from 'lucide-vue-next';
import { useRouter } from 'vue-router';

const router = useRouter();
const isSidebarOpen = ref(true);

const logout = () => {
  localStorage.removeItem('token');
  router.push('/login');
};
</script>

<template>
  <div class="min-h-screen bg-wood-950 text-wood-50 flex font-sans">
    <!-- Sidebar -->
    <aside 
      class="fixed lg:static inset-y-0 left-0 z-50 w-64 bg-wood-900/40 backdrop-blur-xl border-r border-wood-800/50 transition-transform duration-300 transform"
      :class="isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-20'"
    >
      <div class="h-full flex flex-col p-4">
        <div class="flex items-center space-x-3 mb-10 px-2">
          <div class="w-10 h-10 rounded-xl bg-nightlight flex items-center justify-center text-wood-950 shadow-lg shadow-nightlight/20">
            <LayoutDashboard :size="24" />
          </div>
          <h1 v-if="isSidebarOpen" class="text-3xl font-bold bg-linear-to-r from-nightlight-light to-wood-300 bg-clip-text text-transparent">Lumina ERP</h1>
        </div>

        <nav class="flex-1 space-y-2">
          <router-link 
            to="/dashboard" 
            class="flex items-center space-x-3 p-3 rounded-xl transition hover:bg-wood-800/50 group"
            active-class="bg-wood-800 border border-wood-700 text-nightlight-light shadow-lg shadow-black/20"
          >
            <LayoutDashboard :size="20" class="group-hover:text-nightlight transition" />
            <span v-if="isSidebarOpen">Dashboard</span>
          </router-link>

          <router-link 
            to="/inventory" 
            class="flex items-center space-x-3 p-3 rounded-xl transition hover:bg-wood-800/50 group"
            active-class="bg-wood-800 border border-wood-700 text-nightlight-light shadow-lg shadow-black/20"
          >
            <Package :size="20" class="group-hover:text-nightlight transition" />
            <span v-if="isSidebarOpen">Estoque</span>
          </router-link>

          <router-link 
            to="/finance" 
            class="flex items-center space-x-3 p-3 rounded-xl transition hover:bg-wood-800/50 group"
            active-class="bg-wood-800 border border-wood-700 text-nightlight-light shadow-lg shadow-black/20"
          >
            <CircleDollarSign :size="20" class="group-hover:text-nightlight transition" />
            <span v-if="isSidebarOpen">Financeiro</span>
          </router-link>

          <router-link 
            to="/customers" 
            class="flex items-center space-x-3 p-3 rounded-xl transition hover:bg-wood-800/50 group"
            active-class="bg-wood-800 border border-wood-700 text-nightlight-light shadow-lg shadow-black/20"
          >
            <Users :size="20" class="group-hover:text-nightlight transition" />
            <span v-if="isSidebarOpen">Clientes</span>
          </router-link>

          <router-link 
            to="/orders" 
            class="flex items-center space-x-3 p-3 rounded-xl transition hover:bg-wood-800/50 group"
            active-class="bg-wood-800 border border-wood-700 text-nightlight-light shadow-lg shadow-black/20"
          >
            <ShoppingCart :size="20" class="group-hover:text-nightlight transition" />
            <span v-if="isSidebarOpen">Vendas</span>
          </router-link>

          <router-link 
            to="/suppliers" 
            class="flex items-center space-x-3 p-3 rounded-xl transition hover:bg-wood-800/50 group"
            active-class="bg-wood-800 border border-wood-700 text-nightlight-light shadow-lg shadow-black/20"
          >
            <Truck :size="20" class="group-hover:text-nightlight transition" />
            <span v-if="isSidebarOpen">Fornecedores</span>
          </router-link>
        </nav>

        <button 
          @click="logout"
          class="flex items-center space-x-3 p-3 rounded-xl transition hover:bg-red-500/10 text-wood-400 hover:text-red-400 mt-auto"
        >
          <LogOut :size="20" />
          <span v-if="isSidebarOpen">Sair</span>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col min-w-0">
      <header class="h-16 border-b border-wood-800/50 bg-wood-950/20 backdrop-blur-md flex items-center justify-between px-6">
        <button @click="isSidebarOpen = !isSidebarOpen" class="lg:hidden p-2 hover:bg-wood-800 rounded-lg">
          <Menu v-if="!isSidebarOpen" />
          <X v-else />
        </button>
        <div class="flex items-center space-x-4">
          <div class="flex flex-col items-end">
            <span class="text-sm font-semibold">Admin</span>
            <span class="text-xs text-wood-400">victor.erbs</span>
          </div>
          <div class="w-10 h-10 rounded-full bg-wood-800 border border-wood-700 overflow-hidden">
            <div class="w-full h-full bg-linear-to-br from-wood-600 to-wood-800 flex items-center justify-center">V</div>
          </div>
        </div>
      </header>

      <div class="flex-1 p-6 lg:p-10 overflow-auto">
        <router-view />
      </div>
    </main>
  </div>
</template>
