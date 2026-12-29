<template>
  <div class="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-[#F7F1E9]">
    <div class="max-w-xl w-full text-center">
      <!-- رسم توضيحي -->
      <div class="relative mb-8">
        <div
          class="text-[120px] sm:text-[160px] leading-none font-black text-[#795548] opacity-10 select-none"
        >
          404
        </div>

        <div class="absolute inset-0 flex items-center justify-center">
          <div
            class="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white shadow-lg flex items-center justify-center border border-[#E6D5C3]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="w-14 h-14 text-[#795548]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="1.5"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M9.75 9.75h.008v.008H9.75V9.75zm4.5 0h.008v.008h-.008V9.75zM9 15a4.5 4.5 0 006 0M12 3a9 9 0 100 18 9 9 0 000-18z"
              />
            </svg>
          </div>
        </div>
      </div>

      <!-- النص -->
      <div class="space-y-4">
        <span
          class="inline-block bg-[#E6D5C3] text-[#795548] text-xs font-bold px-4 py-2 rounded-full"
        >
          خطأ 404
        </span>

        <h1 class="text-2xl sm:text-3xl font-black text-[#4B3428]">عذرًا! الصفحة غير موجودة</h1>

        <p class="text-sm sm:text-base text-[#8A7463] leading-8 max-w-md mx-auto">
          يبدو أن الصفحة التي تبحثين عنها غير متاحة، أو ربما تم نقلها أو حذفها. لا تقلقي، يمكنك
          العودة واستكشاف المهارات من جديد.
        </p>
      </div>

      <!-- الأزرار -->
      <div class="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
        <button
          @click="goHome"
          class="w-full sm:w-auto bg-[#795548] text-white font-bold px-7 py-3 rounded-xl hover:bg-[#4B3428] transition shadow-sm"
        >
          العودة للرئيسية
        </button>

        <button
          @click="goBack"
          class="w-full sm:w-auto bg-white text-[#4B3428] border border-[#E6D5C3] font-bold px-7 py-3 rounded-xl hover:bg-[#F7F1E9] transition"
        >
          الرجوع للصفحة السابقة
        </button>
      </div>

      <p class="text-xs text-[#8A7463] mt-10">SkillSwap — المعرفة تنمو بالمشاركة</p>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goHome = () => {
  router.push({ name: 'home' })
}

const goBack = () => {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push({ name: 'home' })
  }
}
</script>
