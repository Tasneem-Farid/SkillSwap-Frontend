<template>
  <div v-if="uiStore.toast.show"
       :class="uiStore.toast.type === 'success' ? 'bg-brandSuccess' : 'bg-brandError'"
       class="fixed bottom-6 left-6 z-50 text-white px-6 py-3 rounded-xl shadow-xl flex items-center space-x-3 space-x-reverse">
    <span class="font-bold text-sm">{{ uiStore.toast.message }}</span>
  </div>
</template>

<script setup>
import { useUiStore } from '../stores/ui';
const uiStore = useUiStore();
</script>