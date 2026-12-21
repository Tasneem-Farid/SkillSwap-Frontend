<template>
  <div class="max-w-2xl mx-auto px-4 py-10">
    <div class="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
      <h2 class="text-2xl font-black text-brandDark mb-2">إضافة مهارة جديدة</h2>
      <p class="text-brandMuted text-xs mb-6">أدخل تفاصيل المهارة التي تود تقديمها لتبادلها مع الآخرين (FR-05)</p>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-brandDark mb-1">عنوان المهارة *</label>
          <input v-model="form.title" required type="text" placeholder="مثال: أساسيات التصوير الاحترافي بالجوال"
                 class="w-full bg-brandBg px-4 py-2.5 rounded-xl border border-gray-200 focus:border-brandPrimary focus:outline-none text-xs" />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-brandDark mb-1">التصنيف *</label>
            <select v-model="form.category" class="w-full bg-brandBg px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none">
              <option v-for="cat in skillsStore.categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-brandDark mb-1">المستوى *</label>
            <select v-model="form.level" class="w-full bg-brandBg px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none">
              <option value="مبتدئ">مبتدئ</option>
              <option value="متوسط">متوسط</option>
              <option value="خبير">خبير</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-brandDark mb-1">وصف المهارة ومحتوى التدريب *</label>
          <textarea v-model="form.description" required rows="4" placeholder="اكتب نبذة واضحة عما ستعلمه للطرف الآخر..."
                    class="w-full bg-brandBg px-4 py-2.5 rounded-xl border border-gray-200 focus:border-brandPrimary focus:outline-none text-xs"></textarea>
        </div>

        <button type="submit" class="w-full bg-brandPrimary text-white font-bold py-3 rounded-xl text-xs hover:bg-blue-700 transition">
          نشر المهارة
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useSkillsStore } from '../stores/skills';
import { useAuthStore } from '../stores/auth';

const skillsStore = useSkillsStore();
const authStore = useAuthStore();
const router = useRouter();

const form = ref({
  title: '',
  category: 'البرمجة والتطوير',
  level: 'متوسط',
  description: ''
});

const handleSubmit = async () => {
  await skillsStore.addSkill(form.value, authStore.user.name);
  router.push('/explore');
};
</script>