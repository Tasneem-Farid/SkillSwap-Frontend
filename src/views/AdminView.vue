
<template>
  <div class="max-w-7xl mx-auto px-4 py-10">

    <!-- عنوان الصفحة -->
    <div class="mb-8">
      <h1 class="text-2xl font-black text-brandDark">
        لوحة تحكم مدير النظام (Admin)
      </h1>
      <p class="text-brandMuted text-xs mt-2">
        إدارة المهارات ومتابعة مؤشرات المنصة والتعامل مع البلاغات
      </p>
    </div>

    <!-- الإحصائيات -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
      <div class="bg-white p-5 rounded-2xl border border-gray-200">
        <span class="text-xs text-brandMuted font-bold">إجمالي المهارات المعروضة</span>
        <span class="text-2xl font-black text-brandPrimary block mt-2">
          {{ skillsStore.skills.length }}
        </span>
      </div>

      <div class="bg-white p-5 rounded-2xl border border-gray-200">
        <span class="text-xs text-brandMuted font-bold">طلبات التبادل النشطة</span>
        <span class="text-2xl font-black text-brandSuccess block mt-2">
          {{ requestsStore.requests.length }}
        </span>
      </div>

      <div class="bg-white p-5 rounded-2xl border border-gray-200">
        <span class="text-xs text-brandMuted font-bold">البلاغات المعلقة</span>
        <span class="text-2xl font-black text-brandError block mt-2">
          {{ skillsStore.reports.length }}
        </span>
      </div>
    </div>

    <!-- إضافة مهارة -->
    <div class="bg-white rounded-2xl border border-gray-200 p-6 mb-10 shadow-sm">
      <div class="mb-6">
        <h2 class="text-lg font-black text-brandDark">
          إضافة مهارة لتعليمها
        </h2>
        <p class="text-xs text-brandMuted mt-2">
          أضيفي المهارات التي تتقنينها ليتمكن المستخدمون من طلب تبادلها معكِ.
        </p>
      </div>

      <form @submit.prevent="submitSkill" class="space-y-5">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label class="block text-sm font-bold text-brandDark mb-2">
              اسم المهارة
            </label>
            <input
              v-model.trim="skillForm.title"
              type="text"
              placeholder="مثال: تعليم اللغة الإنجليزية"
              required
              class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brandPrimary"
            />
          </div>

          <div>
            <label class="block text-sm font-bold text-brandDark mb-2">
              تصنيف المهارة
            </label>
            <select
              v-model="skillForm.category"
              required
              class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brandPrimary bg-white"
            >
              <option disabled value="">اختاري التصنيف</option>
              <option
                v-for="category in skillsStore.categories"
                :key="category"
                :value="category"
              >
                {{ category }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-bold text-brandDark mb-2">
              مستوى إتقان المهارة
            </label>
            <select
              v-model="skillForm.level"
              required
              class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brandPrimary bg-white"
            >
              <option disabled value="">اختاري المستوى</option>
              <option value="مبتدئ">مبتدئ</option>
              <option value="متوسط">متوسط</option>
              <option value="متقدم">متقدم</option>
              <option value="خبير">خبير</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-bold text-brandDark mb-2">
              المهارة التي أرغب بتعلمها مقابلها
            </label>
            <input
              v-model.trim="skillForm.wantedSkill"
              type="text"
              placeholder="مثال: التصميم الجرافيكي"
              class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brandPrimary"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm font-bold text-brandDark mb-2">
            وصف المهارة
          </label>
          <textarea
            v-model.trim="skillForm.description"
            rows="4"
            required
            placeholder="اكتبي وصفًا للمهارة وما الذي يستطيع المتعلم اكتسابه..."
            class="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-brandPrimary resize-none"
          ></textarea>
        </div>

        <div class="flex justify-end">
          <button
            type="submit"
            :disabled="isSubmitting"
            class="bg-brandPrimary text-white font-bold px-7 py-3 rounded-xl hover:bg-blue-700 transition disabled:opacity-50"
          >
            {{ isSubmitting ? 'جارٍ الإضافة...' : '+ إضافة المهارة' }}
          </button>
        </div>
      </form>
    </div>

    <!-- إدارة جميع مهارات المستخدمين -->
    <div class="bg-white rounded-2xl border border-gray-200 p-6 mb-10">
      <div class="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <h2 class="font-bold text-brandDark">
            إدارة جميع مهارات المنصة
          </h2>
          <p class="text-xs text-brandMuted mt-2">
            يمكنكِ مراجعة وحذف أي مهارة، بغض النظر عن صاحبها.
          </p>
        </div>

        <span class="text-xs bg-blue-50 text-brandPrimary px-3 py-2 rounded-lg font-bold">
          {{ adminSkills.length }} مهارة
        </span>
      </div>

      <div
        v-if="adminSkills.length === 0"
        class="text-center py-8 text-brandMuted text-sm"
      >
        لا توجد مهارات على المنصة حاليًا.
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="skill in adminSkills"
          :key="skill.id"
          class="border border-gray-100 bg-brandBg rounded-xl p-4"
        >
          <div class="flex justify-between items-start gap-3">
            <div>
              <h3 class="font-bold text-brandDark">
                {{ skill.title }}
              </h3>

              <p class="text-xs text-brandPrimary mt-2">
                {{ skill.category }}
              </p>

              <p class="text-xs text-brandMuted mt-2">
                أضافها:
                {{ skill.userName || 'مستخدم غير معروف' }}
              </p>
            </div>

            <span class="text-xs bg-white rounded-lg px-3 py-1 text-brandMuted">
              {{ skill.level }}
            </span>
          </div>

          <p class="text-xs text-brandMuted leading-6 mt-3">
            {{ skill.description }}
          </p>

          <p v-if="skill.wantedSkill" class="text-xs text-brandDark mt-2">
            يريد تعلم: {{ skill.wantedSkill }}
          </p>

          <!-- زر حذف أي مهارة -->
          <div class="flex justify-end mt-4">
            <button
              @click="confirmDelete(skill)"
              :disabled="deletingId === skill.id"
              class="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg text-xs font-bold transition disabled:opacity-50"
            >
              {{ deletingId === skill.id ? 'جارٍ الحذف...' : 'حذف المهارة' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- مراجعة البلاغات -->
    <div class="bg-white rounded-2xl border border-gray-200 p-6">
      <h3 class="font-bold text-sm text-brandDark mb-4">
        مراجعة بلاغات المحتوى المخالف
      </h3>

      <div
        v-if="skillsStore.reports.length === 0"
        class="text-center py-8 text-brandMuted text-xs"
      >
        لا توجد بلاغات مخالفة حاليًا.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-right text-xs">
          <thead class="bg-brandBg text-brandMuted">
            <tr>
              <th class="p-3">المهارة المبلغ عنها</th>
              <th class="p-3">صاحب المهارة</th>
              <th class="p-3">سبب البلاغ</th>
              <th class="p-3">الإجراء</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="rep in skillsStore.reports"
              :key="rep.id"
              class="border-b border-gray-100"
            >
              <td class="p-3 font-bold">{{ rep.skillTitle }}</td>
              <td class="p-3 text-brandMuted">{{ rep.author }}</td>
              <td class="p-3 text-brandError">{{ rep.reason }}</td>

              <td class="p-3">
                <div class="flex gap-2">
                  <button
                    @click="confirmDeleteReport(rep)"
                    class="bg-brandError text-white px-3 py-1 rounded hover:bg-red-700"
                  >
                    حذف المهارة
                  </button>

                  <button
                    @click="skillsStore.dismissReport(rep.id)"
                    class="bg-gray-100 text-brandDark px-3 py-1 rounded hover:bg-gray-200"
                  >
                    تجاهل البلاغ
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useSkillsStore } from '../stores/skills';
import { useRequestsStore } from '../stores/requests';
import { useAuthStore } from '../stores/auth';

const skillsStore = useSkillsStore();
const requestsStore = useRequestsStore();
const authStore = useAuthStore();

const isSubmitting = ref(false);
const deletingId = ref(null);

const skillForm = ref({
  title: '',
  category: '',
  level: '',
  wantedSkill: '',
  description: ''
});

// عرض جميع مهارات المستخدمين لمدير النظام
const adminSkills = computed(() => skillsStore.skills);

// إضافة مهارة جديدة مع بيانات المديرة
const submitSkill = async () => {
  if (
    !skillForm.value.title ||
    !skillForm.value.category ||
    !skillForm.value.level ||
    !skillForm.value.description
  ) {
    return;
  }

  if (!authStore.user) return;

  isSubmitting.value = true;

  try {
    await skillsStore.addSkill(
      {
        ...skillForm.value,
        userId: authStore.user.id,
        userImage: authStore.user.image
      },
      authStore.user.name
    );

    skillForm.value = {
      title: '',
      category: '',
      level: '',
      wantedSkill: '',
      description: ''
    };
  } catch (error) {
    console.error('خطأ في إضافة المهارة:', error);
  } finally {
    isSubmitting.value = false;
  }
};

// تأكيد حذف أي مهارة من المنصة
const confirmDelete = async (skill) => {
  const confirmed = window.confirm(
    `هل أنتِ متأكدة من حذف مهارة "${skill.title}" لصاحبها "${skill.userName || 'مستخدم غير معروف'}"؟`
  );

  if (!confirmed) return;

  deletingId.value = skill.id;

  try {
    await skillsStore.deleteSkillByAdmin(skill.id);
  } catch (error) {
    console.error('خطأ في حذف المهارة:', error);
  } finally {
    deletingId.value = null;
  }
};

// حذف المهارة من خلال البلاغ
const confirmDeleteReport = async (report) => {
  const confirmed = window.confirm(
    `هل أنتِ متأكدة من حذف مهارة "${report.skillTitle}"؟`
  );

  if (!confirmed) return;

  try {
    await skillsStore.deleteReportedSkill(report);
  } catch (error) {
    console.error('خطأ في حذف المهارة المبلغ عنها:', error);
  }
};

onMounted(async () => {
  await Promise.all([
    skillsStore.fetchSkills(),
    skillsStore.fetchReports(),
    requestsStore.fetchRequests()
  ]);
});
</script>
