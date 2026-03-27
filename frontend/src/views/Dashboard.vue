<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  Users,
  ShoppingCart,
  ArrowRight
} from 'lucide-vue-next';
import { Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { api } from '../utils/api';
import { formatCurrency } from '../utils/format';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const metrics = ref({
  totalSales: 0,
  totalCustomers: 0,
  totalInventory: 0,
  monthlyProfit: 0
});

const chartData = ref({
  labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
  datasets: [
    {
      label: 'Faturamento Mensal',
      backgroundColor: 'rgba(212, 175, 55, 0.1)',
      borderColor: '#D4AF37',
      pointBackgroundColor: '#D4AF37',
      pointBorderColor: '#fff',
      fill: true,
      data: [0, 0, 0, 0, 0, 0],
      tension: 0.4
    }
  ]
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1A1814',
      titleColor: '#D4AF37',
      bodyColor: '#fff',
      borderColor: '#3D382E',
      borderWidth: 1
    }
  },
  scales: {
    y: {
      grid: { color: 'rgba(255, 255, 255, 0.05)' },
      ticks: { color: '#888' }
    },
    x: {
      grid: { display: false },
      ticks: { color: '#888' }
    }
  }
};

const fetchDashboardStats = async () => {
  try {
    const data = await api.get('/dashboard/stats');
    metrics.value = data.metrics;
    chartData.value = {
      labels: data.chartData.labels,
      datasets: [
        {
          label: 'Faturamento Mensal',
          backgroundColor: 'rgba(212, 175, 55, 0.1)',
          borderColor: '#D4AF37',
          pointBackgroundColor: '#D4AF37',
          pointBorderColor: '#fff',
          fill: true,
          data: data.chartData.data,
          tension: 0.4
        }
      ]
    };
  } catch (error) {
    console.error('Erro ao carregar métricas:', error);
  }
};

onMounted(fetchDashboardStats);
</script>

<template>
  <div>
    <div class="mb-10">
      <h1 class="text-3xl font-bold mb-2">Visão Geral</h1>
      <p class="text-wood-400">Bem-vindo ao Lumina ERP, Victor.</p>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      <div class="bg-wood-900/40 border border-wood-800/50 p-6 rounded-3xl group hover:border-nightlight/30 transition">
        <div class="flex items-center justify-between mb-4">
          <div class="p-3 bg-nightlight/10 rounded-2xl text-nightlight"><ShoppingCart :size="20"/></div>
          <span class="text-xs font-bold text-green-400">+12%</span>
        </div>
        <div class="text-2xl font-bold">{{ metrics.totalSales }}</div>
        <div class="text-wood-400 text-xs font-medium uppercase tracking-wider">Vendas Totais</div>
      </div>

      <div class="bg-wood-900/40 border border-wood-800/50 p-6 rounded-3xl group hover:border-nightlight/30 transition">
        <div class="flex items-center justify-between mb-4">
          <div class="p-3 bg-blue-500/10 rounded-2xl text-blue-400"><Users :size="20"/></div>
          <span class="text-xs font-bold text-blue-400">+5%</span>
        </div>
        <div class="text-2xl font-bold">{{ metrics.totalCustomers }}</div>
        <div class="text-wood-400 text-xs font-medium uppercase tracking-wider">Clientes Ativos</div>
      </div>

      <div class="bg-wood-900/40 border border-wood-800/50 p-6 rounded-3xl group hover:border-nightlight/30 transition">
        <div class="flex items-center justify-between mb-4">
          <div class="p-3 bg-orange-500/10 rounded-2xl text-orange-400"><Package :size="20"/></div>
          <span class="text-xs font-bold text-red-400">-2%</span>
        </div>
        <div class="text-2xl font-bold">{{ metrics.totalInventory }} un</div>
        <div class="text-wood-400 text-xs font-medium uppercase tracking-wider">Estoque Total</div>
      </div>

      <div class="bg-wood-900/40 border border-wood-800/50 p-6 rounded-3xl group hover:border-nightlight/30 transition">
        <div class="flex items-center justify-between mb-4">
          <div class="p-3 bg-green-500/10 rounded-2xl text-green-400"><TrendingUp :size="20"/></div>
          <span class="text-xs font-bold text-green-400">Saudável</span>
        </div>
        <div class="text-2xl font-bold">{{ formatCurrency(metrics.monthlyProfit) }}</div>
        <div class="text-wood-400 text-xs font-medium uppercase tracking-wider">Faturamento Mensal</div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
      <div class="lg:col-span-2 bg-wood-900/40 border border-wood-800/50 p-8 rounded-3xl shadow-xl backdrop-blur-md">
        <div class="flex items-center justify-between mb-8">
          <h2 class="text-xl font-bold capitalize">Análise de Performance</h2>
          <select class="bg-wood-950 border border-wood-800 rounded-lg px-3 py-1.5 text-xs outline-none">
            <option>Últimos 6 meses</option>
            <option>Este ano</option>
          </select>
        </div>
        <div class="h-[300px]">
          <Line :data="chartData" :options="chartOptions" />
        </div>
      </div>

      <div class="bg-wood-900/40 border border-wood-800/50 p-8 rounded-3xl shadow-xl backdrop-blur-md flex flex-col justify-between">
        <div>
          <h2 class="text-xl font-bold mb-6">Ações Rápidas</h2>
          <div class="space-y-4">
            <button @click="$router.push('/orders')" class="w-full bg-nightlight/5 hover:bg-nightlight/10 border border-nightlight/20 p-4 rounded-2xl flex items-center justify-between group transition">
              <span class="font-semibold text-nightlight">Nova Venda</span>
              <ArrowRight :size="18" class="group-hover:translate-x-1 transition" />
            </button>
            <button @click="$router.push('/inventory')" class="w-full bg-wood-800/30 hover:bg-wood-800/50 border border-wood-700/50 p-4 rounded-2xl flex items-center justify-between group transition">
              <span class="font-semibold text-wood-300">Repor Estoque</span>
              <ArrowRight :size="18" class="group-hover:translate-x-1 transition" />
            </button>
          </div>
        </div>
        
        <div class="mt-8 p-6 bg-nightlight/5 border border-nightlight/10 rounded-2xl">
          <div class="text-xs font-bold text-nightlight uppercase tracking-widest mb-1">Dica Premium</div>
          <p class="text-sm text-wood-400">Você tem 3 produtos com o estoque abaixo do mínimo configurado.</p>
        </div>
      </div>
    </div>
  </div>
</template>
