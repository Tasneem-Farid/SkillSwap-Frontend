
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import apiClient from '../api/axios';
import { useUiStore } from './ui';

export const useSkillsStore = defineStore('skills', () => {
  const uiStore = useUiStore();

  const skills = ref([]);
  const reports = ref([]);
  const searchQuery = ref('');
  const selectedCategory = ref('الكل');

  const categories = [
    'البرمجة والتطوير',
    'التصميم والجرافيك',
    'اللغات والترجمة',
    'التسويق الرقمي',
    'كتابة المحتوى'
  ];

  // تنسيق بيانات المهارة القادمة من Laravel
  const formatSkill = (skill) => ({
    ...skill,
    userName: skill.user?.name || skill.userName || 'مستخدم',
    image: skill.image_url || skill.image || ''
  });

  // تنسيق البلاغ القادم من Laravel ليتوافق مع الواجهة
  const formatReport = (report) => ({
    ...report,
    skillId: report.skill_id,
    skillTitle: report.skill?.title || 'مهارة محذوفة',
    author: report.skill?.user?.name || 'مستخدم غير معروف',
    reason: report.reason
  });

  // جلب المهارات
  const fetchSkills = async () => {
    try {
      const res = await apiClient.get('/skills');

      skills.value = (res.data.skills || []).map(formatSkill);
    } catch (error) {
      console.error('خطأ في جلب المهارات:', error);

      uiStore.showToast(
        error.response?.data?.message || 'تعذر تحميل المهارات',
        'error'
      );
    }
  };

  // جلب البلاغات من قاعدة البيانات
  const fetchReports = async () => {
    try {
      const res = await apiClient.get('/admin/reports');

      reports.value = (res.data.reports || []).map(formatReport);
    } catch (error) {
      console.error('خطأ في جلب البلاغات:', error);

      uiStore.showToast(
        error.response?.data?.message || 'تعذر تحميل البلاغات',
        'error'
      );
    }
  };

  // تصفية المهارات
  const filteredSkills = computed(() => {
    return skills.value.filter(skill => {
      const matchCat =
        selectedCategory.value === 'الكل' ||
        skill.category === selectedCategory.value;

      const matchQuery =
        (skill.title || '').includes(searchQuery.value) ||
        (skill.description || '').includes(searchQuery.value);

      return matchCat && matchQuery;
    });
  });

  // إضافة مهارة
  const addSkill = async (skillData) => {
    try {
      const res = await apiClient.post('/skills', {
        title: skillData.title,
        description: skillData.description,
        category: skillData.category,
        level: skillData.level,
        image_url:
          skillData.image_url ||
          skillData.imageUrl ||
          skillData.image ||
          null
      });

      skills.value.unshift(formatSkill(res.data.skill));

      uiStore.showToast(
        'تمت إضافة مهارتك بنجاح ونشرها للمجتمع!',
        'success'
      );

      return true;
    } catch (error) {
      console.error('خطأ في إضافة المهارة:', error);

      const message =
        error.response?.data?.errors
          ? Object.values(error.response.data.errors).flat()[0]
          : error.response?.data?.message || 'تعذر إضافة المهارة';

      uiStore.showToast(message, 'error');
      return false;
    }
  };

  // تعديل مهارة
  const updateSkill = async (skillId, skillData) => {
    try {
      const res = await apiClient.put(`/skills/${skillId}`, {
        title: skillData.title,
        description: skillData.description,
        category: skillData.category,
        level: skillData.level,
        image_url:
          skillData.image_url ||
          skillData.imageUrl ||
          skillData.image ||
          null
      });

      const updatedSkill = formatSkill(res.data.skill);

      const index = skills.value.findIndex(
        skill => Number(skill.id) === Number(skillId)
      );

      if (index !== -1) {
        skills.value[index] = updatedSkill;
      }

      uiStore.showToast('تم تعديل المهارة بنجاح', 'success');
      return true;

    } catch (error) {
      console.error('خطأ في تعديل المهارة:', error);

      const message =
        error.response?.data?.errors
          ? Object.values(error.response.data.errors).flat()[0]
          : error.response?.data?.message || 'تعذر تعديل المهارة';

      uiStore.showToast(message, 'error');
      return false;
    }
  };

  // حذف مهارة
  const deleteSkill = async (skillId) => {
    try {
      await apiClient.delete(`/skills/${skillId}`);
      await fetchSkills();
      await fetchReports();

      uiStore.showToast('تم حذف المهارة بنجاح', 'success');
      return true;

    } catch (error) {
      console.error('خطأ في حذف المهارة:', error);

      uiStore.showToast(
        error.response?.data?.message || 'تعذر حذف المهارة',
        'error'
      );

      return false;
    }
  };

  // حذف مهارة بواسطة المدير
  const deleteSkillByAdmin = async (skillId) => {
    return await deleteSkill(skillId);
  };

  // إرسال بلاغ إلى Laravel
  const reportSkill = async (skill, reason) => {
    try {
      await apiClient.post('/reports', {
        skill_id: skill.id,
        reason: reason || 'محتوى مخالف لشروط المنصة'
      });

      uiStore.showToast(
        'تم إرسال البلاغ لمراجعته من قبل الإدارة',
        'success'
      );

      return true;

    } catch (error) {
      console.error('خطأ في إرسال البلاغ:', error);

      const message =
        error.response?.data?.errors
          ? Object.values(error.response.data.errors).flat()[0]
          : error.response?.data?.message || 'تعذر إرسال البلاغ';

      uiStore.showToast(message, 'error');
      return false;
    }
  };

  // حذف المهارة المبلغ عنها
  const deleteReportedSkill = async (report) => {
    try {
      await apiClient.delete(`/skills/${report.skillId}`);

      await fetchSkills();
      await fetchReports();

      uiStore.showToast(
        'تم حذف المحتوى المخالف بنجاح',
        'success'
      );

      return true;

    } catch (error) {
      console.error('خطأ في حذف المهارة المبلغ عنها:', error);

      uiStore.showToast(
        error.response?.data?.message || 'تعذر حذف المهارة',
        'error'
      );

      return false;
    }
  };

  // تجاهل البلاغ وحذفه من قائمة البلاغات
  const dismissReport = async (reportId) => {
    try {
      await apiClient.delete(`/admin/reports/${reportId}`);

      await fetchReports();

      uiStore.showToast(
        'تم رفض البلاغ والإبقاء على المهارة',
        'success'
      );

      return true;

    } catch (error) {
      console.error('خطأ في تجاهل البلاغ:', error);

      uiStore.showToast(
        error.response?.data?.message || 'تعذر تجاهل البلاغ',
        'error'
      );

      return false;
    }
  };

  return {
    skills,
    reports,
    categories,
    searchQuery,
    selectedCategory,
    filteredSkills,
    fetchSkills,
    fetchReports,
    addSkill,
    updateSkill,
    deleteSkill,
    deleteSkillByAdmin,
    reportSkill,
    deleteReportedSkill,
    dismissReport
  };
});
