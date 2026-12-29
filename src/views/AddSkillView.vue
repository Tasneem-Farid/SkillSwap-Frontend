<template>
  <div class="max-w-2xl mx-auto px-4 py-10">
    <div class="bg-white rounded-2xl border border-[#E6D5C3] p-8 shadow-sm">
      <h2 class="text-2xl font-black text-[#4B3428] mb-2">إضافة مهارة جديدة</h2>

      <p class="text-[#8A7463] text-xs mb-6">
        أدخل تفاصيل المهارة التي تود تقديمها لتبادلها مع الآخرين (FR-05)
      </p>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-[#4B3428] mb-1"> عنوان المهارة * </label>

          <input
            v-model="form.title"
            required
            type="text"
            placeholder="مثال: أساسيات التصوير الاحترافي بالجوال"
            class="w-full bg-[#F7F1E9] px-4 py-2.5 rounded-xl border border-[#E6D5C3] focus:border-[#795548] focus:outline-none text-xs"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="relative">
            <label class="block text-xs font-bold text-[#4B3428] mb-1"> التصنيف * </label>

            <button
              type="button"
              @click="showCategoryMenu = !showCategoryMenu; showLevelMenu = false"
              class="w-full bg-[#F7F1E9] px-4 py-2.5 rounded-xl border border-[#E6D5C3] text-xs text-right text-[#4B3428] flex items-center justify-between"
            >
              <span>{{ form.category }}</span>
              <span class="text-[#795548]">⌄</span>
            </button>

            <div
              v-if="showCategoryMenu"
              class="absolute top-full right-0 left-0 mt-1 z-30 bg-white border border-[#E6D5C3] rounded-xl shadow-lg overflow-hidden"
            >
              <button
                v-for="cat in skillsStore.categories"
                :key="cat"
                type="button"
                @click="form.category = cat; showCategoryMenu = false"
                class="block w-full text-right px-4 py-3 text-xs transition-colors"
                :class="
                  form.category === cat
                    ? 'bg-[#795548] text-white'
                    : 'text-[#4B3428] hover:bg-[#E6D5C3]'
                "
              >
                {{ cat }}
              </button>
            </div>
          </div>

          <div class="relative">
            <label class="block text-xs font-bold text-[#4B3428] mb-1"> المستوى * </label>

            <button
              type="button"
              @click="showLevelMenu = !showLevelMenu; showCategoryMenu = false"
              class="w-full bg-[#F7F1E9] px-4 py-2.5 rounded-xl border border-[#E6D5C3] text-xs text-right text-[#4B3428] flex items-center justify-between"
            >
              <span>{{ form.level }}</span>
              <span class="text-[#795548]">⌄</span>
            </button>

            <div
              v-if="showLevelMenu"
              class="absolute top-full right-0 left-0 mt-1 z-30 bg-white border border-[#E6D5C3] rounded-xl shadow-lg overflow-hidden"
            >
              <button
                v-for="level in levels"
                :key="level"
                type="button"
                @click="form.level = level; showLevelMenu = false"
                class="block w-full text-right px-4 py-3 text-xs transition-colors"
                :class="
                  form.level === level
                    ? 'bg-[#795548] text-white'
                    : 'text-[#4B3428] hover:bg-[#E6D5C3]'
                "
              >
                {{ level }}
              </button>
            </div>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-[#4B3428] mb-1">
            وصف المهارة ومحتوى التدريب *
          </label>

          <textarea
            v-model="form.description"
            required
            rows="4"
            placeholder="اكتب نبذة واضحة عما ستعلمه للطرف الآخر..."
            class="w-full bg-[#F7F1E9] px-4 py-2.5 rounded-xl border border-[#E6D5C3] focus:border-[#795548] focus:outline-none text-xs"
          ></textarea>
        </div>

        <button
          type="submit"
          class="w-full bg-[#795548] text-white font-bold py-3 rounded-xl text-xs hover:bg-[#4B3428] transition"
        >
          نشر المهارة
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSkillsStore } from '../stores/skills'
import { useAuthStore } from '../stores/auth'

const skillsStore = useSkillsStore()
const authStore = useAuthStore()
const router = useRouter()

const levels = ['مبتدئ', 'متوسط', 'خبير']

const showCategoryMenu = ref(false)
const showLevelMenu = ref(false)

const form = ref({
  title: '',
  category: 'البرمجة والتطوير',
  level: 'متوسط',
  description: '',
})

const handleSubmit = async () => {
  await skillsStore.addSkill(form.value, authStore.user.name)
  router.push('/explore')
}
</script>
