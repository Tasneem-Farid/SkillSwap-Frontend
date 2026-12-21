<script setup>

import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { mockApi, default as apiClient } from '../api/axios';
import { useSkillsStore } from '../stores/skills';
import { useAuthStore } from '../stores/auth';
import { useUiStore } from '../stores/ui';

const route = useRoute();
const skillsStore = useSkillsStore();
const authStore = useAuthStore();
const uiStore = useUiStore();

const profileUser = ref(null);
const loading = ref(true);
const editing = ref(false);
const saving = ref(false);

const selectedImage = ref(null);
const imagePreview = ref('');

const editForm = ref({
  name: '',
  bio: '',
  desiredSkillsText: ''
});

const isMyProfile = computed(() =>
  String(authStore.user?.id) === String(profileUser.value?.id)
);

const userSkills = computed(() => {
  const profileId = profileUser.value?.id;

  return skillsStore.skills.filter(skill => {
    if (profileId == null) return false;

    if (skill.userId != null) {
      return String(skill.userId) === String(profileId);
    }

    if (skill.user_id != null) {
      return String(skill.user_id) === String(profileId);
    }

    return skill.userName === profileUser.value?.name;
  });
});

// تحويل مسار الصورة إلى رابط قابل للعرض
const getImageUrl = (image) => {
  if (!image) return 'https://i.pravatar.cc/150?img=68';

  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }

  return `http://localhost:8000/storage/${image}`;
};

// تحميل الملف الشخصي

// تحميل الملف الشخصي
const loadProfile = async () => {
  loading.value = true;

  try {
    const profileId = route.params.id;
    const loggedInUser = authStore.user;

    if (
      loggedInUser &&
      String(loggedInUser.id) === String(profileId)
    ) {
      const localResponse = await mockApi.getUserById(profileId);
      const localUser = localResponse.data || {};

      profileUser.value = {
        ...localUser,
        ...loggedInUser,
        desiredSkills: localUser.desiredSkills || [],
        image: getImageUrl(loggedInUser.image)
      };
    } else {
      const response = await mockApi.getUserById(profileId);
      profileUser.value = response.data;
    }

    await skillsStore.fetchSkills();

  } catch (error) {
    console.error('حدث خطأ أثناء تحميل الملف الشخصي:', error);
    profileUser.value = null;

  } finally {
    loading.value = false;
  }
};
// بدء تعديل الملف الشخصي
const startEditing = () => {
  editForm.value = {
    name: profileUser.value.name || '',
    bio: profileUser.value.bio || '',
    desiredSkillsText: (profileUser.value.desiredSkills || []).join('، ')
  };

  selectedImage.value = null;
  imagePreview.value = getImageUrl(profileUser.value.image);
  editing.value = true;
};

// اختيار صورة من الجهاز
const handleImageChange = (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
    uiStore.showToast('اختاري صورة بصيغة JPG أو PNG أو WEBP', 'error');
    event.target.value = '';
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    uiStore.showToast('حجم الصورة يجب ألا يتجاوز 2 ميجابايت', 'error');
    event.target.value = '';
    return;
  }

  selectedImage.value = file;

  if (imagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreview.value);
  }

  imagePreview.value = URL.createObjectURL(file);
};

// إلغاء التعديل
const cancelEditing = () => {
  if (imagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreview.value);
  }

  selectedImage.value = null;
  imagePreview.value = '';
  editing.value = false;
};

// حفظ التعديلات

const saveProfile = async () => {
  if (!isMyProfile.value || !profileUser.value) return;

  if (!editForm.value.name.trim()) {
    uiStore.showToast('يرجى إدخال الاسم', 'error');
    return;
  }

  saving.value = true;

  try {
    const formData = new FormData();

    formData.append('name', editForm.value.name.trim());
    formData.append('bio', editForm.value.bio || '');

    const desiredSkills = editForm.value.desiredSkillsText
      .split(/[،,]/)
      .map(skill => skill.trim())
      .filter(Boolean);

    desiredSkills.forEach((skill, index) => {
      formData.append(`desired_skills[${index}]`, skill);
    });

    if (selectedImage.value) {
      formData.append('image', selectedImage.value);
    }

    const response = await apiClient.post('/profile', formData);

    const backendUser = response.data.user;

    const updatedData = {
      name: backendUser.name,
      image: backendUser.image,
      bio: backendUser.bio || '',
      desiredSkills: backendUser.desired_skills || []
    };

    profileUser.value = {
      ...profileUser.value,
      ...updatedData,
      image: getImageUrl(backendUser.image)
    };

    authStore.user = {
      ...authStore.user,
      ...updatedData
    };

    localStorage.setItem('user', JSON.stringify(authStore.user));

    if (imagePreview.value.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview.value);
    }

    selectedImage.value = null;
    imagePreview.value = '';
    editing.value = false;

    uiStore.showToast('تم تحديث الملف الشخصي بنجاح', 'success');

  } catch (error) {
    console.error('خطأ أثناء حفظ الملف الشخصي:', error);

    const message =
      error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat()[0]
        : error.response?.data?.message || 'تعذر حفظ التعديلات';

    uiStore.showToast(message, 'error');

  } finally {
    saving.value = false;
  }
};


// فتح نافذة طلب التبادل
const openExchange = (skill) => {
  if (!authStore.user) {
    uiStore.showToast('يرجى تسجيل الدخول أولاً لإرسال طلب تبادل', 'error');
    return;
  }

  if (String(authStore.user.id) === String(skill.userId || skill.user_id)) {
    uiStore.showToast('لا يمكنك طلب تبادل مهارة من حسابك', 'error');
    return;
  }

  uiStore.exchangeModal.skill = skill;
  uiStore.exchangeModal.show = true;
};

watch(() => route.params.id, loadProfile);
onMounted(loadProfile);
</script>


<template>
  <div class="profile-page min-h-screen py-10 px-4" dir="rtl">

    <div v-if="loading" class="max-w-5xl mx-auto py-32 text-center">
      <div class="loading-spinner mx-auto mb-4"></div>
      <p class="text-gray-500 font-bold">جاري تحميل الملف الشخصي...</p>
    </div>

    <div
      v-else-if="!profileUser"
      class="max-w-xl mx-auto bg-white rounded-3xl p-12 text-center shadow-sm"
    >
      <div class="text-5xl mb-5">👤</div>

      <h2 class="text-2xl font-extrabold text-brandDark mb-3">
        المستخدم غير موجود
      </h2>

      <p class="text-gray-500 mb-6">
        عذرًا، لم نتمكن من العثور على هذا الملف الشخصي.
      </p>

      <RouterLink to="/explore" class="main-button">
        استكشاف المهارات
      </RouterLink>
    </div>

    <main v-else class="max-w-5xl mx-auto space-y-6">

      <!-- بطاقة الملف الشخصي -->
      <section class="profile-card bg-white rounded-3xl overflow-hidden">

        <div class="profile-cover">
          <div class="cover-decoration cover-decoration-one"></div>
          <div class="cover-decoration cover-decoration-two"></div>

          <div class="cover-content">
            <span class="cover-label">SKILLSWAP COMMUNITY</span>
            <h2>كل مهارة بداية لفرصة جديدة</h2>
            <p>المعرفة تنمو بالمشاركة</p>
          </div>
        </div>

        <div class="px-6 md:px-10 pb-8">

          <div class="profile-heading">

            <div class="profile-identity">

              <div class="profile-image-wrapper">
                <img
                  :src="getImageUrl(profileUser.image)"
                  :alt="profileUser.name"
                  class="profile-image"
                />
              </div>

              <div class="profile-name">
                <div class="flex flex-wrap items-center gap-2">

                  <h1>{{ profileUser.name }}</h1>

                  <span
                    v-if="profileUser.role === 'admin'"
                    class="admin-badge"
                  >
                    ✦ مدير النظام
                  </span>

                </div>

                <p>
                  {{ profileUser.role === 'admin'
                    ? 'إدارة مجتمع SkillSwap'
                    : 'عضو في مجتمع SkillSwap'
                  }}
                </p>
              </div>

            </div>

            <button
              v-if="isMyProfile && !editing"
              @click="startEditing"
              class="edit-button"
            >
              <span>✏️</span>
              تعديل الملف الشخصي
            </button>

          </div>

          <!-- إحصائيات الحساب -->
          <div class="stats-grid">

            <div class="stat-card">
              <span class="stat-icon">💡</span>

              <div>
                <strong>{{ userSkills.length }}</strong>
                <p>مهارة مقدمة</p>
              </div>
            </div>

            <div class="stat-card">
              <span class="stat-icon">🎯</span>

              <div>
                <strong>{{ profileUser.desiredSkills?.length || 0 }}</strong>
                <p>مهارة يرغب بتعلمها</p>
              </div>
            </div>

            <div class="stat-card">
              <span class="stat-icon">📅</span>

              <div>
                <strong class="date-stat">
                  {{ profileUser.joinedDate || '—' }}
                </strong>

                <p>تاريخ الانضمام</p>
              </div>
            </div>

          </div>

          <!-- تعديل الملف الشخصي -->
          <div v-if="editing" class="edit-panel">

            <div class="section-heading">
              <div>
                <span class="section-kicker">ACCOUNT SETTINGS</span>
                <h2>تعديل الملف الشخصي</h2>
              </div>

              <span class="heading-icon">⚙️</span>
            </div>

            <div class="edit-fields">

              <div class="field-group">
                <label>الاسم الكامل</label>

                <input
                  v-model="editForm.name"
                  type="text"
                  placeholder="أدخل اسمك"
                />
              </div>

             <div class="field-group">
  <label>الصورة الشخصية</label>

  <div class="image-upload-area">
    <img
      :src="imagePreview || getImageUrl(profileUser.image)"
      alt="معاينة الصورة الشخصية"
      class="image-preview"
    />

    <label for="profile-image-input" class="upload-button">
      📷 اختيار صورة من الجهاز
    </label>

    <input
      id="profile-image-input"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      @change="handleImageChange"
      hidden
    />

    <small>
      الصيغ المسموحة JPG وPNG وWEBP، بحد أقصى 2 ميجابايت.
    </small>
  </div>
</div>

              <div class="field-group">
  <label for="bio">النبذة التعريفية</label>
  <textarea
    id="bio"
    v-model="editForm.bio"
    placeholder="عرّف عن نفسك، وشارك اهتماماتك ومهاراتك وما تطمح إلى تعلمه..."
    rows="4"
  ></textarea>
</div>

              <div class="field-group full-width">
                <label>المهارات التي أرغب بتعلمها</label>

                <input
                  v-model="editForm.desiredSkillsText"
                  type="text"
                  placeholder="مثال: البرمجة، التصميم، اللغة الإنجليزية"
                />

                <small>افصل بين المهارات باستخدام الفاصلة.</small>
              </div>

            </div>

            <div class="flex flex-wrap gap-3 mt-6">

              <button
                @click="saveProfile"
                :disabled="saving"
                class="main-button"
              >
                {{ saving ? 'جاري الحفظ...' : '✓ حفظ التعديلات' }}
              </button>

              <button
                @click="cancelEditing"
                :disabled="saving"
                class="cancel-button"
              >
                إلغاء
              </button>

            </div>
          </div>

          <!-- النبذة التعريفية -->
          <div v-else class="about-section">

            <div class="section-heading">
              <div>
                <span class="section-kicker">ABOUT ME</span>
                <h2>نبذة عني</h2>
              </div>

              <span class="heading-icon">✦</span>
            </div>

            <p class="about-text">
              {{ profileUser.bio || 'لم يضف المستخدم نبذة شخصية بعد.' }}
            </p>

            <div class="about-footer">
              <span>🤝 جزء من مجتمع SkillSwap</span>
              <span>نتعلم معًا وننجح معًا</span>
            </div>

          </div>

        </div>
      </section>

      <!-- المهارات المقدمة -->
      <section class="content-card">

        <div class="section-heading mb-6">

          <div>
            <span class="section-kicker">SKILLS OFFERED</span>
            <h2>المهارات التي يقدمها</h2>

            <p class="section-description">
              المهارات والخبرات التي يشاركها هذا المستخدم مع الآخرين
            </p>
          </div>

          <span class="count-badge">
            {{ userSkills.length }} مهارة
          </span>

        </div>

        <div
          v-if="userSkills.length"
          class="grid grid-cols-1 md:grid-cols-2 gap-4"
        >

          <article
            v-for="skill in userSkills"
            :key="skill.id"
            class="skill-card"
          >

            <div class="skill-card-icon">✧</div>

            <div class="flex-1">

              <h3>{{ skill.title }}</h3>
              <p>{{ skill.description }}</p>

              <div class="skill-details">
                <span class="skill-category">
                  {{ skill.category }}
                </span>

                <span v-if="skill.level" class="skill-level">
                  مستوى الإتقان: {{ skill.level }}
                </span>
              </div>

              <p v-if="skill.wantedSkill" class="wanted-skill-note">
                🎯 يرغب بتعلم: {{ skill.wantedSkill }}
              </p>

              <button
                v-if="!isMyProfile"
                @click="openExchange(skill)"
                class="exchange-button"
              >
                🤝 طلب تبادل
              </button>

            </div>
          </article>

        </div>

        <div v-else class="empty-state">
          <span>💡</span>
          <h3>لا توجد مهارات مضافة حتى الآن</h3>
          <p>ستظهر هنا المهارات التي يشاركها المستخدم مع المجتمع.</p>
        </div>

      </section>

      <!-- المهارات المطلوبة -->
      <section class="content-card">

        <div class="section-heading mb-6">

          <div>
            <span class="section-kicker">WANTED SKILLS</span>
            <h2>المهارات التي يرغب بتعلمها</h2>

            <p class="section-description">
              المجالات التي يطمح المستخدم إلى تطوير معرفته فيها
            </p>
          </div>

          <span class="heading-icon">🎯</span>

        </div>

        <div
          v-if="profileUser.desiredSkills?.length"
          class="desired-skills"
        >

          <span
            v-for="(skill, index) in profileUser.desiredSkills"
            :key="index"
            class="desired-skill"
          >
            <span>✦</span>
            {{ skill }}
          </span>

        </div>

        <div v-else class="empty-state">
          <span>🎯</span>
          <h3>لم يتم تحديد مهارات مطلوبة</h3>
          <p>يمكن للمستخدم إضافة المهارات التي يرغب في تعلمها.</p>
        </div>

      </section>

      <div class="text-center py-3">
        <RouterLink to="/explore" class="back-link">
          ← العودة إلى استكشاف المهارات
        </RouterLink>
      </div>

    </main>
  </div>
</template>

<style scoped>
.profile-page {
  background: #f3f6fa;
  color: #172b4d;
}

.profile-card,
.content-card {
  border: 1px solid #edf1f6;
  box-shadow: 0 8px 30px rgba(23, 43, 77, 0.045);
}

.profile-cover {
  min-height: 190px;
  position: relative;
  overflow: hidden;
  background: linear-gradient(115deg, #2563eb 0%, #214da5 48%, #172b4d 100%);
  display: flex;
  align-items: center;
  padding: 30px 45px;
}

.cover-content {
  position: relative;
  z-index: 2;
  color: white;
}

.cover-label,
.section-kicker {
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: 800;
  opacity: 0.75;
}

.cover-content h2 {
  font-size: 23px;
  font-weight: 800;
  margin-top: 10px;
}

.cover-content p {
  font-size: 13px;
  opacity: 0.8;
  margin-top: 5px;
}

.cover-decoration {
  position: absolute;
  border: 1px solid rgba(255,255,255,0.13);
  border-radius: 50%;
}

.cover-decoration-one {
  width: 280px;
  height: 280px;
  left: 8%;
  top: -150px;
}

.cover-decoration-two {
  width: 200px;
  height: 200px;
  left: 25%;
  bottom: -150px;
}

.profile-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-top: -20px;
  padding-top: 10px;
  position: relative;
  z-index: 3;
}

.profile-identity {
  display: flex;
  align-items: flex-end;
  gap: 18px;
}

.profile-image-wrapper {
  position: relative;
  flex-shrink: 0;
}

.profile-image {
  width: 112px;
  height: 112px;
  object-fit: cover;
  border-radius: 25px;
  border: 5px solid white;
  background: white;
  box-shadow: 0 5px 20px rgba(0,0,0,0.12);
}

.profile-name {
  padding-bottom: 12px;
}

.profile-name h1 {
  font-size: 25px;
  font-weight: 900;
  color: #172b4d;
}

.profile-name p {
  color: #8490a1;
  font-size: 13px;
  margin-top: 5px;
}

.admin-badge {
  background: #eff6ff;
  color: #2563eb;
  font-size: 11px;
  padding: 5px 10px;
  border-radius: 30px;
  font-weight: 800;
}

.edit-button,
.main-button {
  background: #2563eb;
  color: white;
  border-radius: 12px;
  padding: 12px 20px;
  font-size: 13px;
  font-weight: 800;
  transition: 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.edit-button:hover,
.main-button:hover {
  background: #1d4ed8;
  transform: translateY(-2px);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 30px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 13px;
  background: #f7f9fc;
  border: 1px solid #edf1f6;
  padding: 16px;
  border-radius: 17px;
}

.stat-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  background: #eaf1ff;
  font-size: 19px;
}

.stat-card strong {
  font-size: 19px;
  font-weight: 900;
  color: #172b4d;
}

.stat-card p {
  font-size: 11px;
  color: #8792a2;
  margin-top: 3px;
}

.stat-card .date-stat {
  font-size: 13px;
}

.about-section,
.edit-panel {
  border-top: 1px solid #edf0f5;
  margin-top: 30px;
  padding-top: 27px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.section-heading h2 {
  font-size: 19px;
  font-weight: 900;
  color: #172b4d;
  margin-top: 5px;
}

.section-kicker {
  color: #2563eb;
  font-size: 9px;
}

.heading-icon {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: #eff5ff;
  color: #2563eb;
  font-size: 19px;
  flex-shrink: 0;
}

.about-text {
  color: #64748b;
  font-size: 14px;
  line-height: 2.2;
  margin-top: 18px;
  text-align: justify;
  white-space: pre-line;
}

.about-footer {
  border-top: 1px solid #f0f2f6;
  margin-top: 22px;
  padding-top: 16px;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 11px;
  color: #98a2b1;
}

.content-card {
  background: white;
  border-radius: 25px;
  padding: 30px;
}

.section-description {
  font-size: 12px;
  color: #94a0af;
  margin-top: 7px;
}

.count-badge {
  background: #eff5ff;
  color: #2563eb;
  border-radius: 10px;
  padding: 8px 13px;
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
}

.skill-card {
  display: flex;
  gap: 15px;
  padding: 20px;
  border: 1px solid #edf1f6;
  border-radius: 17px;
  transition: 0.2s ease;
  background: #fff;
}

.skill-card:hover {
  border-color: #bfd3ff;
  box-shadow: 0 8px 20px rgba(37,99,235,0.06);
  transform: translateY(-3px);
}

.skill-card-icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  background: #eff5ff;
  color: #2563eb;
  border-radius: 13px;
  font-size: 22px;
}

.skill-card h3 {
  font-size: 15px;
  font-weight: 800;
  color: #172b4d;
}

.skill-card p {
  color: #8390a0;
  font-size: 12px;
  line-height: 1.9;
  margin-top: 7px;
}

.skill-details {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.skill-category {
  display: inline-block;
  padding: 5px 11px;
  background: #f1f5f9;
  color: #64748b;
  border-radius: 8px;
  font-size: 10px;
  font-weight: 700;
}

.skill-level {
  display: inline-block;
  padding: 5px 11px;
  background: #ecfdf5;
  color: #15803d;
  border-radius: 8px;
  font-size: 10px;
  font-weight: 700;
}

.wanted-skill-note {
  margin-top: 12px;
  color: #64748b;
  font-size: 11px;
}

.exchange-button {
  margin-top: 15px;
  padding: 9px 15px;
  background: #2563eb;
  color: white;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 800;
  transition: 0.2s ease;
}

.exchange-button:hover {
  background: #1d4ed8;
  transform: translateY(-2px);
}

.desired-skills {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.desired-skill {
  background: #eff5ff;
  color: #2458bb;
  border: 1px solid #e0eaff;
  border-radius: 12px;
  padding: 11px 16px;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.empty-state {
  text-align: center;
  padding: 30px 15px;
  background: #f8fafc;
  border: 1px dashed #dce4ef;
  border-radius: 17px;
}

.empty-state > span {
  font-size: 30px;
}

.empty-state h3 {
  font-size: 14px;
  font-weight: 800;
  margin-top: 12px;
  color: #475569;
}

.empty-state p {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 6px;
}

.edit-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-top: 25px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.field-group.full-width {
  grid-column: 1 / -1;
}

.field-group label {
  font-size: 13px;
  font-weight: 800;
  color: #334155;
}

.field-group input,
.field-group textarea {
  width: 100%;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 13px 15px;
  font-family: inherit;
  font-size: 13px;
  outline: none;
  transition: 0.2s;
}

.field-group input:focus,
.field-group textarea:focus {
  border-color: #2563eb;
  background: white;
  box-shadow: 0 0 0 3px rgba(37,99,235,0.08);
}

.field-group textarea {
  resize: vertical;
  line-height: 1.9;
}

.field-group small {
  font-size: 11px;
  color: #94a3b8;
}

.cancel-button {
  background: #f1f5f9;
  color: #475569;
  border-radius: 12px;
  padding: 12px 22px;
  font-size: 13px;
  font-weight: 800;
}

.cancel-button:hover {
  background: #e2e8f0;
}

.back-link {
  color: #2563eb;
  font-size: 13px;
  font-weight: 800;
  transition: 0.2s;
}

.back-link:hover {
  color: #172b4d;
}

.loading-spinner {
  width: 35px;
  height: 35px;
  border: 3px solid #dbeafe;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 640px) {
  .profile-cover {
    min-height: 150px;
    padding: 22px;
  }

  .cover-content h2 {
    font-size: 18px;
  }

  .profile-heading {
    margin-top: -20px;
    padding-top: 10px;
    align-items: flex-start;
  }

  .profile-identity {
    align-items: flex-end;
    gap: 12px;
  }

  .profile-image {
    width: 85px;
    height: 85px;
    border-radius: 19px;
  }

  .profile-name {
    padding-bottom: 7px;
  }

  .profile-name h1 {
    font-size: 19px;
  }

  .profile-name p {
    font-size: 11px;
  }

  .edit-button {
    width: 100%;
  }

  .stats-grid {
    grid-template-columns: 1fr;
    gap: 9px;
    margin-top: 22px;
  }

  .stat-card {
    padding: 12px;
  }

  .content-card {
    padding: 22px 17px;
  }

  .about-text {
    font-size: 13px;
    text-align: right;
  }

  .about-footer {
    flex-direction: column;
  }

  .edit-fields {
    grid-template-columns: 1fr;
  }

  .field-group.full-width {
    grid-column: auto;
  }
}

/* تنسيقات رفع الصورة الشخصية */
.image-upload-area {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.image-preview {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 18px;
  border: 3px solid #e2e8f0;
  background: #f8fafc;
}

.upload-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 11px 16px;
  border-radius: 10px;
  background: #eff5ff;
  color: #2563eb;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
  transition: 0.2s ease;
}

.upload-button:hover {
  background: #dbeafe;
}
</style>