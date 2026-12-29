<template>
  <div class="max-w-4xl mx-auto px-4 py-10">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
      <div>
        <h1 class="text-2xl font-black text-[#4B3428] mb-2">الإشعارات</h1>
        <p class="text-sm text-[#8A7463]">تابعي آخر المستجدات وطلبات تبادل المهارات الخاصة بك.</p>
      </div>

      <button
        v-if="requestsStore.unreadCount > 0"
        @click="requestsStore.markAllAsRead()"
        :disabled="isLoading"
        class="bg-[#795548] text-white text-xs font-bold px-4 py-3 rounded-xl hover:bg-[#4B3428] transition disabled:opacity-50"
      >
        تحديد الكل كمقروء
      </button>
    </div>

    <div class="bg-white rounded-2xl border border-[#E6D5C3] shadow-sm overflow-hidden">
      <div class="flex justify-between items-center px-6 py-4 border-b border-[#E6D5C3]">
        <span class="text-sm font-bold text-[#4B3428]"> جميع الإشعارات </span>

        <span class="text-xs text-[#8A7463]">
          {{ requestsStore.userNotifications.length }} إشعار
        </span>
      </div>

      <div v-if="isLoading" class="text-center py-16 text-xs text-[#8A7463]">
        جارٍ تحميل الإشعارات...
      </div>

      <div v-else-if="requestsStore.userNotifications.length === 0" class="text-center py-16 px-4">
        <div
          class="w-16 h-16 bg-[#F7F1E9] rounded-full flex items-center justify-center mx-auto mb-4 text-2xl"
        >
          🔔
        </div>

        <h3 class="font-bold text-[#4B3428] mb-2">لا توجد إشعارات حتى الآن</h3>

        <p class="text-xs text-[#8A7463]">ستظهر هنا إشعارات طلبات التبادل والرسائل الجديدة.</p>
      </div>

      <div v-else class="divide-y divide-[#E6D5C3]">
        <div
          v-for="notification in requestsStore.userNotifications"
          :key="notification.id"
          class="p-5 flex items-start gap-4 transition hover:bg-[#F7F1E9]"
          :class="!notification.isRead ? 'bg-[#F7F1E9]' : 'bg-white'"
        >
          <div
            class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-lg"
            :class="iconStyle(notification.type)"
          >
            {{ notificationIcon(notification.type) }}
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <h3 class="text-sm font-bold text-[#4B3428]">
                {{ notification.title }}
              </h3>

              <span
                v-if="!notification.isRead"
                class="w-2 h-2 rounded-full bg-[#795548]"
                title="غير مقروء"
              ></span>
            </div>

            <p class="text-xs text-[#8A7463] leading-6">
              {{ notification.message }}
            </p>

            <span class="block text-[10px] text-[#A67C62] mt-2">
              {{ formatDate(notification.createdAt) }}
            </span>

            <button
              v-if="notification.type === 'new-message' && notification.requestId"
              @click="openMessage(notification)"
              class="mt-3 bg-[#795548] text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-[#4B3428] transition"
            >
              💬 فتح المحادثة
            </button>
          </div>

          <div class="flex flex-col gap-2 shrink-0">
            <button
              v-if="!notification.isRead"
              @click="requestsStore.markAsRead(notification.id)"
              class="text-[10px] font-bold text-[#795548] hover:underline"
            >
              تحديد كمقروء
            </button>

            <button
              @click="requestsStore.deleteNotification(notification.id)"
              class="text-[10px] font-bold text-brandError hover:underline"
            >
              حذف
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useRequestsStore } from '../stores/requests'

const requestsStore = useRequestsStore()
const router = useRouter()

const isLoading = ref(true)

const notificationIcon = (type) => {
  if (type === 'new-request') return '📩'
  if (type === 'request-accepted') return '✅'
  if (type === 'request-rejected') return '❌'
  if (type === 'new-message') return '💬'
  return '🔔'
}

const iconStyle = (type) => {
  if (type === 'new-request') return 'bg-[#E6D5C3] text-[#795548]'
  if (type === 'request-accepted') return 'bg-green-100 text-green-700'
  if (type === 'request-rejected') return 'bg-red-100 text-red-700'
  if (type === 'new-message') return 'bg-[#F7F1E9] text-[#795548]'
  return 'bg-[#F7F1E9] text-[#8A7463]'
}

const formatDate = (date) => {
  if (!date) return 'غير محدد'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'غير محدد'
  }

  return parsedDate.toLocaleString('ar-PS', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

const openMessage = async (notification) => {
  const success = await requestsStore.markAsRead(notification.id)

  if (!success) return

  await router.push({
    name: 'conversation',
    params: { requestId: notification.requestId },
  })
}

onMounted(async () => {
  isLoading.value = true

  try {
    await requestsStore.fetchNotifications()
  } finally {
    isLoading.value = false
  }
})
</script>
