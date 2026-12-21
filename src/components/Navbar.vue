
<template>
  <header class="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-20">

        <router-link to="/" class="flex items-center space-x-3 space-x-reverse">
          <div class="w-10 h-10 bg-brandPrimary text-white rounded-xl flex items-center justify-center text-lg font-bold shadow-md">
            ⇄
          </div>
          <div>
            <span class="text-2xl font-black text-brandDark">Skill<span class="text-brandPrimary">Swap</span></span>
            <span class="block text-[10px] text-brandMuted -mt-1 font-medium">منصة تبادل المهارات</span>
          </div>
        </router-link>

        <nav class="hidden md:flex space-x-6 space-x-reverse font-bold text-sm">
          <router-link to="/" class="hover:text-brandPrimary transition" active-class="text-brandPrimary">الرئيسية</router-link>
          <router-link to="/explore" class="hover:text-brandPrimary transition" active-class="text-brandPrimary">استكشاف المهارات</router-link>

          <template v-if="authStore.user">
            <router-link to="/add-skill" class="hover:text-brandPrimary transition" active-class="text-brandPrimary">إضافة مهارة</router-link>

            <router-link to="/requests" class="hover:text-brandPrimary transition relative" active-class="text-brandPrimary">
              طلبات التبادل
              <span v-if="requestsStore.pendingCount > 0" class="absolute -top-1 -right-3 bg-brandError text-white text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                {{ requestsStore.pendingCount }}
              </span>
            </router-link>

            <router-link to="/notifications" class="hover:text-brandPrimary transition relative" active-class="text-brandPrimary">
              الإشعارات
              <span
                v-if="requestsStore.unreadCount > 0"
                class="absolute -top-2 -right-3 bg-brandError text-white text-[10px] min-w-5 h-5 px-1 rounded-full font-bold flex items-center justify-center"
              >
                {{ requestsStore.unreadCount }}
              </span>
            </router-link>
          </template>

          <router-link v-if="authStore.isAdmin()" to="/admin" class="hover:text-brandPrimary transition" active-class="text-brandPrimary">
            لوحة الإدارة
          </router-link>
        </nav>

        <div class="flex items-center space-x-3 space-x-reverse">
          <template v-if="authStore.user">
            <router-link
              v-if="authStore.user.id"
              :to="{ name: 'profile', params: { id: authStore.user.id } }"
              class="flex items-center gap-3 bg-brandBg px-3 py-2 rounded-xl border border-gray-200 hover:border-brandPrimary hover:shadow-sm transition"
              title="عرض ملفي الشخصي"
            >
              <img
                :src="getImageUrl(authStore.user.image)"
                alt="الصورة الشخصية"
                class="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm"
              />

              <div class="text-right">
                <span class="block text-xs font-bold text-brandDark">
                  {{ authStore.user.name }}
                </span>
                <span class="block text-[10px] text-brandMuted">
                  {{ authStore.isAdmin() ? 'مدير النظام' : 'مستخدم' }}
                </span>
              </div>
            </router-link>

            <button
              @click="authStore.logout()"
              class="p-2 text-brandMuted hover:text-brandError text-sm font-bold"
            >
              خروج
            </button>
          </template>

          <template v-else>
            <router-link to="/auth" class="bg-brandPrimary text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-blue-700 transition shadow-sm">
              دخول / حساب جديد
            </router-link>
          </template>
        </div>

      </div>
    </div>
  </header>
</template>

<script setup>
import { useAuthStore } from '../stores/auth';
import { useRequestsStore } from '../stores/requests';

const authStore = useAuthStore();
const requestsStore = useRequestsStore();

// تحويل مسار الصورة إلى رابط قابل للعرض
const getImageUrl = (image) => {
  if (!image) return 'https://i.pravatar.cc/150?img=68';

  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }

  return `http://localhost:8000/storage/${image}`;
};
</script>
