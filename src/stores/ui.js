import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUiStore = defineStore('ui', () => {
  const toast = ref({ show: false, message: '', type: 'success' });
  const exchangeModal = ref({ show: false, skill: null });

  const showToast = (message, type = 'success') => {
    toast.value = { show: true, message, type };
    setTimeout(() => {
      toast.value.show = false;
    }, 3500);
  };

  const openExchangeModal = (skill) => {
    exchangeModal.value = { show: true, skill };
  };

  const closeExchangeModal = () => {
    exchangeModal.value = { show: false, skill: null };
  };

  return { toast, exchangeModal, showToast, openExchangeModal, closeExchangeModal };
});