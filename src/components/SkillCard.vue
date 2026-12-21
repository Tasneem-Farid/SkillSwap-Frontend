
<template>
  <div class="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg transition duration-300 flex flex-col justify-between">

    <div>
      <img
        :src="imageUrl"
        :alt="skill.title"
        class="w-full h-48 object-cover transition-transform duration-500 hover:scale-105"
        loading="lazy"
      />

      <div class="p-5">
        <div class="flex justify-between items-start mb-4">
          <span class="bg-blue-50 text-brandPrimary text-xs font-bold px-3 py-1 rounded-full border border-blue-100">
            {{ skill.category }}
          </span>

          <span
            class="text-xs font-semibold px-2 py-0.5 rounded-md"
            :class="skill.level === 'خبير' ? 'bg-purple-50 text-purple-700' : 'bg-emerald-50 text-emerald-700'"
          >
            {{ skill.level }}
          </span>
        </div>

        <h3 class="font-bold text-base text-brandDark mb-2">
          {{ skill.title }}
        </h3>

        <p class="text-brandMuted text-xs leading-relaxed mb-5">
          {{ skill.description }}
        </p>
      </div>
    </div>

    <div class="border-t border-gray-100 p-5 bg-gray-50/70">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-3">
          <RouterLink
            v-if="skillUserId"
            :to="{ name: 'profile', params: { id: skillUserId } }"
            class="shrink-0"
            title="عرض الملف الشخصي"
          >
            <img
              :src="skill.userImage || defaultImage"
              :alt="skill.userName"
              class="w-12 h-12 rounded-full object-cover border-2 border-white ring-2 ring-blue-100 shadow-sm hover:ring-brandPrimary transition"
            />
          </RouterLink>

          <div v-else class="shrink-0">
            <img
              :src="skill.userImage || defaultImage"
              :alt="skill.userName"
              class="w-12 h-12 rounded-full object-cover border-2 border-white ring-2 ring-blue-100 shadow-sm"
            />
          </div>

          <div>
            <RouterLink
              v-if="skillUserId"
              :to="{ name: 'profile', params: { id: skillUserId } }"
              class="block text-xs font-bold text-brandDark hover:text-brandPrimary transition"
            >
              {{ skill.userName }}
            </RouterLink>

            <span v-else class="block text-xs font-bold text-brandDark">
              {{ skill.userName }}
            </span>

            <span class="text-amber-500 text-xs font-bold">
              ★ {{ skill.rating || 0 }}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <template v-if="canManage">
            <button
              @click="$emit('edit', skill)"
              class="text-brandPrimary hover:text-blue-700 text-xs font-bold"
            >
              تعديل ✏️
            </button>

            <button
              @click="$emit('delete', skill)"
              class="text-red-500 hover:text-red-700 text-xs font-bold"
            >
              حذف 🗑
            </button>
          </template>

          <button
            @click="showReportModal = true"
            class="text-gray-400 hover:text-brandError text-xs"
            title="إبلاغ"
          >
            إبلاغ ⚑
          </button>
        </div>
      </div>

      <button
        @click="$emit('exchange', skill)"
        class="w-full bg-brandPrimary text-white font-bold py-2.5 rounded-xl text-xs hover:bg-blue-700 transition"
      >
        طلب تبادل المهارة
      </button>
    </div>

    <!-- نافذة الإبلاغ -->
    <div
      v-if="showReportModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      @click.self="closeReportModal"
    >
      <div class="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">

        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-bold text-brandDark">
            الإبلاغ عن مهارة
          </h3>

          <button
            @click="closeReportModal"
            class="text-gray-400 hover:text-red-500 text-xl"
          >
            ✕
          </button>
        </div>

        <p class="text-sm text-gray-500 mb-2">
          أنت على وشك الإبلاغ عن:
          <span class="font-bold text-brandDark">{{ skill.title }}</span>
        </p>

        <label class="block text-sm font-bold text-gray-700 mb-2">
          سبب البلاغ
        </label>

        <textarea
          v-model="reportReason"
          rows="4"
          maxlength="1000"
          placeholder="اكتب سبب الإبلاغ بالتفصيل..."
          class="w-full border border-gray-200 rounded-xl p-3 text-sm outline-none focus:border-brandPrimary focus:ring-2 focus:ring-blue-100 resize-none"
        ></textarea>

        <p class="text-xs text-gray-400 mt-1">
          {{ reportReason.length }} / 1000 حرف
        </p>

        <p
          v-if="validationError"
          class="text-red-500 text-xs mt-2"
        >
          {{ validationError }}
        </p>

        <div class="flex gap-3 mt-5">
          <button
            @click="submitReport"
            class="flex-1 bg-brandPrimary text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-700 transition"
          >
            إرسال البلاغ
          </button>

          <button
            @click="closeReportModal"
            class="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold text-sm hover:bg-gray-200 transition"
          >
            إلغاء
          </button>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const props = defineProps({
  skill: { type: Object, required: true }
})

const emit = defineEmits(['exchange', 'report', 'delete', 'edit'])

const authStore = useAuthStore()

const showReportModal = ref(false)
const reportReason = ref('')
const validationError = ref('')

const defaultImage = 'https://i.pravatar.cc/150?img=12'

const skillUserId = computed(() =>
  props.skill.userId ||
  props.skill.user_id ||
  props.skill.user?.id ||
  null
)

const isOwner = computed(() =>
  Number(skillUserId.value) === Number(authStore.user?.id)
)

const isAdmin = computed(() =>
  authStore.user?.role === 'admin'
)

const canManage = computed(() =>
  isOwner.value || isAdmin.value
)

const closeReportModal = () => {
  showReportModal.value = false
  reportReason.value = ''
  validationError.value = ''
}

const submitReport = () => {
  if (!reportReason.value.trim()) {
    validationError.value = 'يرجى كتابة سبب البلاغ قبل الإرسال.'
    return
  }

  emit('report', {
    skill: props.skill,
    reason: reportReason.value.trim()
  })

  closeReportModal()
}

const imageUrl = computed(() => {
  const category = props.skill.category || ''

  if (category.includes('برمجة')) {
    return 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=85'
  }

  if (category.includes('تصميم')) {
    return 'https://images.unsplash.com/photo-1523726491678-bf852e717f6a?auto=format&fit=crop&w=800&q=85'
  }

  if (category.includes('تسويق')) {
    return 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=85'
  }

  if (category.includes('تصوير')) {
    return 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=800&q=85'
  }

  if (category.includes('لغة')) {
    return 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=85'
  }

  return 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=85'
})
</script>
