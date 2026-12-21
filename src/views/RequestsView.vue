
<template>
  <div class="max-w-5xl mx-auto px-4 py-10">
    <h1 class="text-2xl font-black text-brandDark mb-1">
      طلبات التبادل
    </h1>

    <p class="text-brandMuted text-xs mb-6">
      متابعة وقبول أو رفض طلبات تبادل المهارات (FR-12 إلى FR-16)
    </p>

    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <!-- التبويبات -->
      <div class="border-b border-gray-200 flex">
        <button
          @click="tab = 'incoming'"
          :class="tab === 'incoming'
            ? 'border-b-2 border-brandPrimary text-brandPrimary font-bold'
            : 'text-brandMuted'"
          class="px-6 py-3.5 text-xs"
        >
          الطلبات المستلمة ({{ requestsStore.incomingRequests.length }})
        </button>

        <button
          @click="tab = 'outgoing'"
          :class="tab === 'outgoing'
            ? 'border-b-2 border-brandPrimary text-brandPrimary font-bold'
            : 'text-brandMuted'"
          class="px-6 py-3.5 text-xs"
        >
          الطلبات المرسلة ({{ requestsStore.outgoingRequests.length }})
        </button>
      </div>

      <div class="p-6">
        <!-- التحميل -->
        <div
          v-if="isLoading"
          class="text-center py-10 text-brandMuted text-xs"
        >
          جارٍ تحميل الطلبات...
        </div>

        <!-- عدم وجود طلبات -->
        <div
          v-else-if="currentRequests.length === 0"
          class="text-center py-10 text-brandMuted text-xs"
        >
          لا توجد طلبات في هذا القسم حالياً.
        </div>

        <!-- عرض الطلبات -->
        <div v-else class="space-y-4">
          <div
            v-for="req in currentRequests"
            :key="req.id"
            class="p-4 rounded-xl border border-gray-200 bg-brandBg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
          >
            <div class="flex-1">
              <span
                class="text-[10px] font-bold px-2 py-1 rounded"
                :class="statusClass(req.status)"
              >
                {{ statusText(req.status) }}
              </span>

              <h4 class="font-bold text-sm text-brandDark mt-3">
                {{
                  tab === 'incoming'
                    ? `طلب من: ${req.senderName}`
                    : `موجّه إلى: ${req.receiverName}`
                }}
              </h4>

              <p class="text-xs text-brandMuted mt-2">
                المهارة المطلوبة:
                <strong class="text-brandDark">
                  {{ req.requestedSkill }}
                </strong>
              </p>

              <p class="text-xs text-brandMuted mt-1">
                المهارة المقدمة بالمقابل:
                <strong class="text-brandDark">
                  {{ req.offeredSkill }}
                </strong>
              </p>

              <p class="text-[10px] text-gray-400 mt-2">
                تاريخ الطلب: {{ formatDate(req.date) }}
              </p>

              <p
                v-if="req.status === 'accepted'"
                class="text-xs text-green-700 font-bold mt-3"
              >
                تم قبول طلب التبادل بنجاح. يمكنكما الآن التواصل.
              </p>

              <p
                v-if="req.status === 'rejected'"
                class="text-xs text-red-700 font-bold mt-3"
              >
                تم رفض طلب التبادل.
              </p>
            </div>

            <!-- أزرار الإجراءات -->
            <div class="flex flex-wrap gap-2">
              <template
                v-if="tab === 'incoming' && req.status === 'pending'"
              >
                <button
                  @click="changeStatus(req.id, 'accepted')"
                  :disabled="isUpdating === req.id"
                  class="bg-brandSuccess text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                >
                  قبول
                </button>

                <button
                  @click="changeStatus(req.id, 'rejected')"
                  :disabled="isUpdating === req.id"
                  class="bg-brandError text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                >
                  رفض
                </button>
              </template>

              <router-link
                v-if="req.status === 'accepted'"
                :to="{
                  name: 'conversation',
                  params: { requestId: req.id }
                }"
                class="bg-brandPrimary text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                <span class="ml-1">💬</span>
                فتح المحادثة
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRequestsStore } from '../stores/requests';

const requestsStore = useRequestsStore();

const tab = ref('incoming');
const isLoading = ref(true);
const isUpdating = ref(null);

// الطلبات حسب التبويب الحالي
const currentRequests = computed(() => {
  return tab.value === 'incoming'
    ? requestsStore.incomingRequests
    : requestsStore.outgoingRequests;
});

// ترجمة حالة الطلب
const statusText = (status) => {
  if (status === 'accepted') return 'مقبول';
  if (status === 'rejected') return 'مرفوض';
  return 'قيد الانتظار';
};

// تنسيق لون الحالة
const statusClass = (status) => {
  if (status === 'accepted') return 'bg-green-100 text-green-800';
  if (status === 'rejected') return 'bg-red-100 text-red-800';
  return 'bg-amber-100 text-amber-800';
};

// تنسيق التاريخ
const formatDate = (date) => {
  if (!date) return 'غير محدد';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString('ar-PS');
};

// قبول أو رفض الطلب
const changeStatus = async (id, status) => {
  if (isUpdating.value !== null) return;

  isUpdating.value = id;

  try {
    await requestsStore.updateStatus(id, status);
  } finally {
    isUpdating.value = null;
  }
};

// تحميل الطلبات عند فتح الصفحة
onMounted(async () => {
  isLoading.value = true;

  try {
    await requestsStore.fetchRequests();
  } finally {
    isLoading.value = false;
  }
});
</script>
