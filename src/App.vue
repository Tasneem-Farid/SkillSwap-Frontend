
<template>
  <div class="min-h-screen flex flex-col justify-between">

    <!-- تنبيه انقطاع الإنترنت -->
    <div
      v-if="isOffline"
      class="bg-red-600 text-white px-4 py-3 text-center shadow-md"
      role="alert"
    >
      <div class="flex items-center justify-center gap-2">
        <span class="text-xl">📡</span>
        <span class="font-bold">لا يوجد اتصال بالإنترنت</span>
      </div>
      <p class="text-sm mt-1">
        تحققي من اتصالك بالإنترنت.
      </p>
    </div>

    <!-- جاري التحقق من الاتصال -->
    <div
      v-else-if="isChecking"
      class="bg-blue-600 text-white px-4 py-3 text-center"
      role="status"
    >
      <span class="font-bold">جاري التحقق من الاتصال...</span>
    </div>

    <!-- فشل التحقق -->
    <div
      v-else-if="connectionFailed"
      class="bg-orange-500 text-white px-4 py-3 text-center"
      role="alert"
    >
      <span class="font-bold">
        عاد الاتصال، لكن تعذر الوصول إلى خدمة الاختبار.
      </span>
      <p class="text-sm mt-1">
        سنحاول التحقق مرة أخرى عند عودة الاتصال.
      </p>
      <button
        @click="checkConnection"
        class="mt-2 bg-white text-orange-700 px-4 py-1 rounded-lg font-bold"
      >
        إعادة المحاولة
      </button>
    </div>

    <!-- نجاح التحقق -->
    <div
      v-else-if="isOnlineAgain"
      class="bg-green-600 text-white px-4 py-3 text-center shadow-md"
      role="status"
    >
      <span class="font-bold">
        ✅ تم استعادة الاتصال والتحقق من إمكانية الوصول للإنترنت
      </span>
      <p class="text-sm mt-1">
        سيتم تحديث الصفحة تلقائيًا...
      </p>
    </div>

    <Navbar />

    <main class="flex-grow">
      <router-view />
    </main>

    <ModalExchange />
    <Toast />
    <Footer />

  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

import Navbar from './components/Navbar.vue';
import Footer from './components/Footer.vue';
import ModalExchange from './components/ModalExchange.vue';
import Toast from './components/Toast.vue';

const isOffline = ref(!navigator.onLine);
const isOnlineAgain = ref(false);
const isChecking = ref(false);
const connectionFailed = ref(false);

let checkController = null;
let reloadTimer = null;

const checkConnection = async () => {
  if (!navigator.onLine) {
    handleOffline();
    return;
  }

  isChecking.value = true;
  isOnlineAgain.value = false;
  connectionFailed.value = false;

  if (checkController) {
    checkController.abort();
  }

  checkController = new AbortController();
  const currentController = checkController;

  const timeout = setTimeout(() => {
    currentController.abort();
  }, 7000);

  try {
    await fetch(
      'https://www.gstatic.com/generate_204',
      {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store',
        signal: currentController.signal
      }
    );

    if (currentController.signal.aborted || !navigator.onLine) {
      return;
    }

    isOffline.value = false;
    isOnlineAgain.value = true;
    connectionFailed.value = false;

    // تحديث الصفحة بعد ظهور رسالة النجاح
    reloadTimer = setTimeout(() => {
      window.location.reload();
    }, 2000);

  } catch (error) {
    if (currentController.signal.aborted && !navigator.onLine) {
      return;
    }

    isOnlineAgain.value = false;
    connectionFailed.value = true;

  } finally {
    clearTimeout(timeout);

    if (checkController === currentController) {
      checkController = null;
      isChecking.value = false;
    }
  }
};

// عند انقطاع الإنترنت
const handleOffline = () => {
  isOffline.value = true;
  isOnlineAgain.value = false;
  connectionFailed.value = false;

  if (checkController) {
    checkController.abort();
    checkController = null;
  }

  if (reloadTimer) {
    clearTimeout(reloadTimer);
    reloadTimer = null;
  }

  isChecking.value = false;
};

// عند عودة الإنترنت
const handleOnline = () => {
  isOffline.value = false;
  checkConnection();
};

onMounted(() => {
  window.addEventListener('offline', handleOffline);
  window.addEventListener('online', handleOnline);
});

onUnmounted(() => {
  window.removeEventListener('offline', handleOffline);
  window.removeEventListener('online', handleOnline);

  if (checkController) {
    checkController.abort();
  }

  if (reloadTimer) {
    clearTimeout(reloadTimer);
  }
});
</script>
