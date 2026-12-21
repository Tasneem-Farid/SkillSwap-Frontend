
<template>
  <div class="max-w-7xl mx-auto px-4 py-10">
    <div class="mb-8">
      <h1 class="text-2xl font-black text-brandDark mb-1">
        استكشاف المهارات
      </h1>
      <p class="text-brandMuted text-xs">
        ابحث وتصفح قائمة المهارات المتاحة التي يقدمها أعضاء المجتمع
      </p>
    </div>

    <!-- البحث والتصفية -->
    <div class="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="md:col-span-2">
        <input
          v-model="skillsStore.searchQuery"
          type="text"
          placeholder="ابحث باسم المهارة أو الوصف..."
          class="w-full bg-brandBg px-4 py-3 rounded-xl border border-transparent focus:border-brandPrimary focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none text-sm"
        />
      </div>

      <div>
        <select
          v-model="skillsStore.selectedCategory"
          class="w-full bg-brandBg px-4 py-3 rounded-xl border border-transparent focus:border-brandPrimary focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none text-sm"
        >
          <option value="الكل">جميع المجالات</option>
          <option
            v-for="cat in skillsStore.categories"
            :key="cat"
            :value="cat"
          >
            {{ cat }}
          </option>
        </select>
      </div>
    </div>

    <!-- بطاقات المهارات -->
    <div
      v-if="skillsStore.filteredSkills.length > 0"
      class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      <SkillCard
        v-for="skill in skillsStore.filteredSkills"
        :key="skill.id"
        :skill="skill"
        @exchange="uiStore.openExchangeModal(skill)"
       @report="(data) => skillsStore.reportSkill(data.skill, data.reason)"
        @delete="handleDelete"
        @edit="openEditModal"
      />
    </div>

    <div
      v-else
      class="text-center py-16 bg-white rounded-2xl border border-gray-200"
    >
      <p class="text-brandMuted text-sm">
        لا توجد مهارات مطابقة لمعايير البحث.
      </p>
    </div>

    <!-- نافذة تعديل المهارة -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      @click.self="closeEditModal"
    >
      <div class="bg-white w-full max-w-xl rounded-2xl shadow-xl p-6 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-black text-brandDark">
            تعديل المهارة
          </h2>

          <button
            @click="closeEditModal"
            type="button"
            class="text-gray-400 hover:text-red-500 text-2xl"
          >
            ×
          </button>
        </div>

        <form @submit.prevent="saveEdit">
          <div class="space-y-4">

            <div>
              <label class="block text-sm font-bold text-brandDark mb-2">
                اسم المهارة
              </label>
              <input
                v-model="editForm.title"
                type="text"
                required
                class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brandPrimary"
              />
            </div>

            <div>
              <label class="block text-sm font-bold text-brandDark mb-2">
                وصف المهارة
              </label>
              <textarea
                v-model="editForm.description"
                required
                rows="4"
                class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brandPrimary"
              ></textarea>
            </div>

            <div>
              <label class="block text-sm font-bold text-brandDark mb-2">
                المجال
              </label>
              <select
                v-model="editForm.category"
                required
                class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brandPrimary"
              >
                <option
                  v-for="cat in skillsStore.categories"
                  :key="cat"
                  :value="cat"
                >
                  {{ cat }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-bold text-brandDark mb-2">
                مستوى المهارة
              </label>
              <input
                v-model="editForm.level"
                type="text"
                required
                placeholder="مثال: مبتدئ أو متوسط أو خبير"
                class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brandPrimary"
              />
            </div>

            <div>
              <label class="block text-sm font-bold text-brandDark mb-2">
                رابط صورة المهارة (اختياري)
              </label>
              <input
                v-model="editForm.image_url"
                type="url"
                placeholder="https://example.com/image.jpg"
                class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brandPrimary"
              />
            </div>

          </div>

          <div class="flex gap-3 mt-7">
            <button
              type="submit"
              :disabled="saving"
              class="flex-1 bg-brandPrimary text-white font-bold py-3 rounded-xl text-sm hover:bg-blue-700 disabled:opacity-50"
            >
              {{ saving ? 'جارٍ الحفظ...' : 'حفظ التعديلات' }}
            </button>

            <button
              type="button"
              @click="closeEditModal"
              :disabled="saving"
              class="px-6 bg-gray-100 text-gray-600 font-bold py-3 rounded-xl text-sm hover:bg-gray-200"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useSkillsStore } from '../stores/skills';
import { useUiStore } from '../stores/ui';
import SkillCard from '../components/SkillCard.vue';

const skillsStore = useSkillsStore();
const uiStore = useUiStore();

const showEditModal = ref(false);
const saving = ref(false);
const selectedSkillId = ref(null);

const editForm = reactive({
  title: '',
  description: '',
  category: '',
  level: '',
  image_url: ''
});

// جلب المهارات عند فتح الصفحة
onMounted(() => {
  skillsStore.fetchSkills();
});

// فتح نافذة التعديل وتعبئة البيانات الحالية
const openEditModal = (skill) => {
  selectedSkillId.value = skill.id;

  editForm.title = skill.title || '';
  editForm.description = skill.description || '';
  editForm.category = skill.category || '';
  editForm.level = skill.level || '';
  editForm.image_url = skill.image_url || skill.image || '';

  showEditModal.value = true;
};

// إغلاق نافذة التعديل
const closeEditModal = () => {
  if (saving.value) return;

  showEditModal.value = false;
  selectedSkillId.value = null;
};

// حفظ التعديلات
const saveEdit = async () => {
  if (!selectedSkillId.value) return;

  saving.value = true;

  const success = await skillsStore.updateSkill(
    selectedSkillId.value,
    { ...editForm }
  );

  saving.value = false;

  if (success) {
    showEditModal.value = false;
    selectedSkillId.value = null;
  }
};

// حذف المهارة بعد تأكيد المستخدم
const handleDelete = async (skill) => {
  const confirmed = window.confirm(
    `هل أنتِ متأكدة من حذف المهارة "${skill.title}"؟`
  );

  if (!confirmed) return;

  await skillsStore.deleteSkill(skill.id);
};
</script>
