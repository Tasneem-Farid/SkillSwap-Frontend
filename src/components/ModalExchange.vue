
<template>
  <div
    v-if="uiStore.exchangeModal.show"
    class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
  >
    <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
      <h3 class="font-bold text-lg text-brandDark mb-2">
        طلب تبادل مهارة
      </h3>

      <p class="text-xs text-brandMuted mb-4">
        تطلب تعلم:
        <strong class="text-brandDark">
          {{ uiStore.exchangeModal.skill?.title }}
        </strong>
      </p>

      <div class="mb-5">
        <label class="block text-xs font-bold text-brandDark mb-2">
          اختر المهارة التي ستقدمها في المقابل:
        </label>

        <select
          v-model="offeredSkillId"
          class="w-full bg-brandBg px-4 py-3 rounded-xl border border-gray-200 text-sm focus:border-brandPrimary focus:outline-none"
        >
          <option value="" disabled>
            اختر إحدى مهاراتك
          </option>

          <option
            v-for="skill in mySkills"
            :key="skill.id"
            :value="String(skill.id)"
          >
            {{ skill.title }}
          </option>
        </select>

        <p
          v-if="mySkills.length === 0"
          class="text-xs text-red-500 mt-2"
        >
          لا تملك مهارات منشورة حاليًا. أضف مهارة أولًا.
        </p>
      </div>

      <div class="flex justify-end gap-2">
        <button
          @click="closeModal"
          class="px-4 py-2 text-xs font-bold text-brandMuted"
        >
          إلغاء
        </button>

        <button
          @click="submitExchange"
          :disabled="isSubmitting || mySkills.length === 0"
          class="px-5 py-2 text-xs font-bold bg-brandPrimary text-white rounded-xl hover:bg-blue-700 disabled:opacity-50"
        >
          {{ isSubmitting ? 'جارٍ الإرسال...' : 'إرسال الطلب' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useUiStore } from '../stores/ui';
import { useRequestsStore } from '../stores/requests';
import { useAuthStore } from '../stores/auth';
import { useSkillsStore } from '../stores/skills';
import { useRouter } from 'vue-router';

const uiStore = useUiStore();
const requestsStore = useRequestsStore();
const authStore = useAuthStore();
const skillsStore = useSkillsStore();
const router = useRouter();

const offeredSkillId = ref('');
const isSubmitting = ref(false);

// عرض مهارات المستخدم الحالي فقط
const mySkills = computed(() => {
  return skillsStore.skills.filter(skill =>
    String(skill.user_id) === String(authStore.user?.id)
  );
});

const closeModal = () => {
  offeredSkillId.value = '';
  uiStore.closeExchangeModal();
};

const submitExchange = async () => {
  if (!authStore.user) {
    closeModal();
    router.push('/auth');
    uiStore.showToast(
      'يرجى تسجيل الدخول أولاً لإرسال طلب تبادل',
      'error'
    );
    return;
  }

  if (!offeredSkillId.value) {
    uiStore.showToast(
      'يرجى اختيار المهارة التي ستقدمها',
      'error'
    );
    return;
  }

  isSubmitting.value = true;

  try {
    const success = await requestsStore.createRequest(
      uiStore.exchangeModal.skill,
      offeredSkillId.value
    );

    if (success) {
      closeModal();
    }
  } finally {
    isSubmitting.value = false;
  }
};
</script>
