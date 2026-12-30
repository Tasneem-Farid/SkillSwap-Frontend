import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useUiStore } from './ui'
import apiClient from '../api/axios'

// بيانات المستخدم الحالي
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

export const useAuthStore = defineStore('auth', () => {
  const uiStore = useUiStore()

  // التحقق من تسجيل الدخول
  const isAuthenticated = () => !!user.value && !!localStorage.getItem('token')

  // التحقق من صلاحية المدير
  const isAdmin = () => user.value?.role === 'admin'

  // تجهيز بيانات المستخدم القادمة من Laravel
  const formatUser = (backendUser) => ({
    ...backendUser,
    image: backendUser.image || 'https://i.pravatar.cc/150?img=12',
    bio: backendUser.bio || '',
    skillsOffered: backendUser.skillsOffered || [],
    desiredSkills: backendUser.desired_skills || backendUser.desiredSkills || [],
    joinedDate: backendUser.joinedDate || '',
  })

  // حفظ بيانات المستخدم وToken
  const saveAuthData = (response) => {
    user.value = formatUser(response.data.user)

    localStorage.setItem('user', JSON.stringify(user.value))

    localStorage.setItem('token', response.data.token)
  }

  // حذف بيانات المصادقة
  const clearAuthData = () => {
    user.value = null
    localStorage.removeItem('user')
    localStorage.removeItem('token')
  }

  // ==========================================
  // تسجيل الدخول
  // ==========================================

  const login = async (email, password, loginType = 'user') => {
    try {
      const response = await apiClient.post('/login', {
        email: email.trim().toLowerCase(),
        password,
      })

      saveAuthData(response)

      const loggedInUser = user.value

      // التحقق من نوع الحساب
      if (loginType === 'admin' && loggedInUser.role !== 'admin') {
        try {
          await apiClient.post('/logout')
        } finally {
          clearAuthData()
        }

        uiStore.showToast('هذا الحساب ليس حساب مدير', 'error')

        return false
      }

      if (loginType === 'user' && loggedInUser.role === 'admin') {
        try {
          await apiClient.post('/logout')
        } finally {
          clearAuthData()
        }

        uiStore.showToast('يرجى استخدام صفحة دخول المدير', 'error')

        return false
      }

      uiStore.showToast('تم تسجيل الدخول بنجاح', 'success')

      return true
    } catch (error) {
      clearAuthData()

      console.error('خطأ في تسجيل الدخول:', error)

      const message =
        error.response?.data?.errors?.email?.[0] ||
        error.response?.data?.message ||
        'تعذر تسجيل الدخول، تأكدي من البيانات والاتصال بالخادم'

      uiStore.showToast(message, 'error')

      return false
    }
  }

  // ==========================================
  // إنشاء حساب جديد
  // ==========================================

  const register = async (userData) => {
    try {
      const response = await apiClient.post('/register', {
        name: userData.name.trim(),
        email: userData.email.trim().toLowerCase(),
        password: userData.password,
        password_confirmation: userData.password_confirmation,

        // إرسال رمز المدير إلى Laravel للتحقق منه
        admin_code: userData.admin_code?.trim() || null,
      })

      saveAuthData(response)

      uiStore.showToast(
        response.data.user?.role === 'admin'
          ? 'تم إنشاء حساب المدير بنجاح!'
          : 'تم إنشاء الحساب بنجاح، مرحباً بك!',
        'success',
      )

      return true
    } catch (error) {
      console.error('خطأ في إنشاء الحساب:', error)

      const errors = error.response?.data?.errors

      const message =
        errors?.email?.[0] ||
        errors?.password?.[0] ||
        errors?.name?.[0] ||
        errors?.admin_code?.[0] ||
        error.response?.data?.message ||
        'تعذر إنشاء الحساب'

      uiStore.showToast(message, 'error')

      return false
    }
  }

  // ==========================================
  // تسجيل الخروج
  // ==========================================

  const logout = async () => {
    try {
      await apiClient.post('/logout')
    } catch (error) {
      console.error('خطأ في تسجيل الخروج:', error)
    } finally {
      clearAuthData()

      uiStore.showToast('تم تسجيل الخروج بنجاح', 'success')
    }
  }

  return {
    user,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
  }
})
