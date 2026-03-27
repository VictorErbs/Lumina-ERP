<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { LogIn, Loader2 } from 'lucide-vue-next';

const router = useRouter();
const email = ref('victor.erbs@lumina.com');
const password = ref('victor');
const isLoading = ref(false);
const error = ref('');

const handleLogin = async () => {
  isLoading.value = true;
  error.value = '';
  
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Erro ao entrar');

    localStorage.setItem('token', data.token);
    router.push('/dashboard');
  } catch (err: any) {
    error.value = err.message;
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen bg-wood-950 flex items-center justify-center p-6 relative overflow-hidden">
    <!-- Glow Effect -->
    <div class="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-nightlight/10 blur-[120px] pointer-events-none"></div>

    <div class="relative z-10 w-full max-w-md bg-wood-900/60 backdrop-blur-2xl border border-wood-800/50 rounded-3xl shadow-2xl p-10 overflow-hidden">
      <div class="flex flex-col items-center mb-8">
        <div class="w-16 h-16 rounded-2xl bg-nightlight flex items-center justify-center text-wood-950 shadow-xl shadow-nightlight/20 mb-4">
          <LogIn :size="32" />
        </div>
        <h1 class="text-3xl font-bold bg-linear-to-r from-nightlight-light to-wood-300 bg-clip-text text-transparent">Lumina ERP</h1>
        <p class="text-wood-400 text-sm mt-2">Gestão inteligente para sua empresa</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-6">
        <div>
          <label class="block text-xs font-semibold text-wood-300 uppercase tracking-wider mb-2">E-mail</label>
          <input 
            v-model="email" 
            type="email" 
            required
            class="w-full bg-wood-950/50 border border-wood-800 rounded-xl px-4 py-3 text-wood-50 focus:border-nightlight/50 focus:ring-1 focus:ring-nightlight/50 outline-none transition"
            placeholder="seu@email.com"
          >
        </div>

        <div>
          <label class="block text-xs font-semibold text-wood-300 uppercase tracking-wider mb-2">Senha</label>
          <input 
            v-model="password" 
            type="password" 
            required
            class="w-full bg-wood-950/50 border border-wood-800 rounded-xl px-4 py-3 text-wood-50 focus:border-nightlight/50 focus:ring-1 focus:ring-nightlight/50 outline-none transition"
            placeholder="••••••••"
          >
        </div>

        <div v-if="error" class="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded-xl">
          {{ error }}
        </div>

        <button 
          type="submit" 
          :disabled="isLoading"
          class="w-full bg-nightlight hover:bg-nightlight-light text-wood-950 font-bold py-3.5 rounded-xl transition shadow-lg shadow-nightlight/10 flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          <Loader2 v-if="isLoading" class="animate-spin" />
          <span>{{ isLoading ? 'Entrando...' : 'Entrar' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>
