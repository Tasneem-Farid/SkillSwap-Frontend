
<template>
  <div class="max-w-md mx-auto px-4 py-16">
    <div class="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">

      <h2 class="text-xl font-bold text-brandDark text-center mb-6">
        {{ isLogin ? (loginType === 'admin' ? 'دخول مدير النظام' : 'تسجيل دخول المستخدم') : 'إنشاء حساب جديد' }}
      </h2>

      <!-- اختيار نوع تسجيل الدخول -->
      <div v-if="isLogin" class="grid grid-cols-2 gap-2 mb-6 bg-brandBg p-1 rounded-xl">
        <button
          type="button"
          @click="loginType = 'user'"
          :class="loginType === 'user' ? 'bg-brandPrimary text-white shadow' : 'text-brandMuted'"
          class="py-2 rounded-lg text-xs font-bold transition"
        >
          دخول المستخدم
        </button>

        <button
          type="button"
          @click="loginType = 'admin'"
          :class="loginType === 'admin' ? 'bg-brandPrimary text-white shadow' : 'text-brandMuted'"
          class="py-2 rounded-lg text-xs font-bold transition"
        >
          دخول المدير
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">

        <!-- الاسم الكامل -->
        <div v-if="!isLogin">
          <label class="block text-xs font-bold text-brandDark mb-1">
            الاسم الكامل *
          </label>

          <input
            v-model="form.name"
            required
            type="text"
            class="w-full bg-brandBg px-3 py-2 rounded-xl border text-xs focus:border-brandPrimary focus:outline-none"
          />
        </div>

        <!-- البريد الإلكتروني -->
        <div>
          <label class="block text-xs font-bold text-brandDark mb-1">
            البريد الإلكتروني *
          </label>

          <input
            v-model="form.email"
            required
            type="email"
            placeholder="أدخل بريدك الإلكتروني"
            class="w-full bg-brandBg px-3 py-2 rounded-xl border text-xs focus:border-brandPrimary focus:outline-none"
          />
        </div>

        <!-- كلمة المرور -->
        <div>
          <label class="block text-xs font-bold text-brandDark mb-1">
            كلمة المرور *
          </label>

          <input
            v-model="form.password"
            required
            type="password"
            minlength="8"
            placeholder="أدخل كلمة المرور"
            class="w-full bg-brandBg px-3 py-2 rounded-xl border text-xs focus:border-brandPrimary focus:outline-none"
          />
        </div>

        <!-- تأكيد كلمة المرور -->
        <div v-if="!isLogin">
          <label class="block text-xs font-bold text-brandDark mb-1">
            تأكيد كلمة المرور *
          </label>

          <input
            v-model="form.password_confirmation"
            required
            type="password"
            minlength="8"
            placeholder="أعد إدخال كلمة المرور"
            class="w-full bg-brandBg px-3 py-2 rounded-xl border text-xs focus:border-brandPrimary focus:outline-none"
          />
        </div>

        <!-- زر الإرسال -->
        <button
          type="submit"
          class="w-full bg-brandPrimary text-white font-bold py-2.5 rounded-xl text-xs hover:bg-blue-700 transition"
        >
          {{ isLogin ? 'دخول' : 'إنشاء حساب' }}
        </button>
      </form>

      <!-- التبديل بين الدخول والتسجيل -->
      <div v-if="loginType === 'user' || !isLogin" class="mt-4 text-center">
        <button
          type="button"
          @click="toggleMode"
          class="text-xs text-brandPrimary hover:underline"
        >
          {{ isLogin ? 'ليس لديك حساب؟ أنشئ حساباً جديداً' : 'لديك حساب بالفعل؟ سجّل دخولك' }}
        </button>
      </div>

      <!-- تنبيه المدير -->
      <div v-if="isLogin && loginType === 'admin'" class="mt-5 p-3 bg-blue-50 rounded-xl text-center">
        <p class="text-xs text-blue-700 font-bold">
          الدخول مخصص لمدير النظام فقط
        </p>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();
const router = useRouter();

const isLogin = ref(true);
const loginType = ref('user');

const form = ref({
  name: '',
  email: '',
  password: '',
  password_confirmation: ''
});

// إعادة تعيين الحقول عند التبديل
const toggleMode = () => {
  isLogin.value = !isLogin.value;
  loginType.value = 'user';

  form.value = {
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  };
};

// تنفيذ تسجيل الدخول أو إنشاء الحساب
const handleSubmit = async () => {
  // التأكد من تطابق كلمتي المرور عند التسجيل
  if (!isLogin.value &&
      form.value.password !== form.value.password_confirmation) {
    alert('كلمتا المرور غير متطابقتين');
    return;
  }

  let success = false;

  if (isLogin.value) {
    success = await authStore.login(
      form.value.email,
      form.value.password,
      loginType.value
    );
  } else {
    success = await authStore.register(form.value);
  }

  if (success) {
    if (authStore.isAdmin()) {
      router.push('/admin');
    } else {
      router.push('/explore');
    }
  }
};
</script>
