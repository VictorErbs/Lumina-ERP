<script setup lang="ts">
import { X } from 'lucide-vue-next';

defineProps<{
  show: boolean;
  title: string;
}>();

defineEmits(['close']);
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="opacity-0 scale-95"
    enter-to-class="opacity-100 scale-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-95"
  >
    <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-wood-950/80 backdrop-blur-sm" @click="$emit('close')"></div>
      
      <!-- Modal Content -->
      <div class="relative w-full max-w-lg bg-wood-900 border border-wood-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div class="p-6 border-b border-wood-800 flex items-center justify-between bg-wood-900/50">
          <h3 class="text-xl font-bold">{{ title }}</h3>
          <button @click="$emit('close')" class="p-2 hover:bg-wood-800 rounded-lg transition text-wood-400 hover:text-wood-50">
            <X :size="20" />
          </button>
        </div>
        
        <div class="p-6 overflow-y-auto flex-1">
          <slot></slot>
        </div>
      </div>
    </div>
  </Transition>
</template>
