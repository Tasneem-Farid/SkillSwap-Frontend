<template>
  <div>
    <section class="relative overflow-hidden border-b border-[#E6D5C3]">
      <div
        class="absolute inset-0 bg-cover bg-center opacity-30"
        style="
          background-image: url('https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=85');
        "
      ></div>

      <div class="absolute inset-0 bg-white/50"></div>

      <div
        class="relative z-10 max-w-7xl mx-auto px-6 py-16 md:py-20 grid md:grid-cols-2 gap-12 items-center"
      >
        <div class="text-center md:text-right">
          <span
            class="inline-block bg-[#F7F1E9] text-[#795548] text-xs font-bold px-4 py-2 rounded-full mb-6 border border-[#E6D5C3]"
          >
            مجتمع تعاوني لتبادل المعرفة
          </span>

          <h1 class="text-4xl md:text-5xl font-black text-[#4B3428] mb-6 leading-tight">
            علّم مهارة تتقنها، واكتسب
            <span class="text-[#795548]">مهارة تطمح لها!</span>
          </h1>

          <p class="text-[#8A7463] text-base leading-8 mb-8">
            منصة SkillSwap توفر بيئة إلكترونية منظمة تجمع أصحاب المهارات والراغبين في تعلمها لتبادل
            الخبرات وبناء مجتمع معرفي متعاون.
          </p>

          <div class="flex justify-center md:justify-start gap-4 flex-wrap">
            <router-link
              to="/explore"
              class="bg-[#795548] text-white font-bold px-7 py-3 rounded-xl hover:bg-[#4B3428] shadow-md transition"
            >
              استعراض المهارات
            </router-link>

            <router-link
              to="/auth"
              class="bg-white border border-[#E6D5C3] text-[#4B3428] font-bold px-7 py-3 rounded-xl hover:bg-[#F7F1E9] transition"
            >
              انضم الآن
            </router-link>
          </div>
        </div>

        <div class="relative">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85"
            alt="مجموعة أشخاص يتعاونون ويتبادلون المعرفة"
            class="w-full h-80 md:h-[430px] object-cover rounded-3xl shadow-xl"
          />

          <div class="absolute -bottom-5 right-5 bg-white p-4 rounded-2xl shadow-lg animate-bounce">
            <p class="text-[#4B3428] font-bold text-sm">نتعلم معًا وننجح معًا</p>
            <p class="text-[#8A7463] text-xs mt-1">المعرفة تنمو بالمشاركة</p>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-white py-16">
      <div class="max-w-7xl mx-auto px-6">
        <h2 class="text-2xl font-black text-center text-[#4B3428] mb-10">نظرة على مجتمعنا</h2>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div class="bg-[#F7F1E9] p-8 rounded-2xl shadow-sm border border-[#E6D5C3]">
            <div class="text-5xl text-[#795548] font-extrabold mb-3">
              {{ skillsStore.skills.length }}
            </div>
            <h3 class="font-bold text-lg text-[#4B3428]">مهارة متاحة</h3>
            <p class="text-[#8A7463] text-xs mt-1">تنمو يومًا بعد يوم!</p>
          </div>

          <div class="bg-[#F7F1E9] p-8 rounded-2xl shadow-sm border border-[#E6D5C3]">
            <div class="text-5xl text-[#795548] font-extrabold mb-3">150+</div>
            <h3 class="font-bold text-lg text-[#4B3428]">عضو مسجل</h3>
            <p class="text-[#8A7463] text-xs mt-1">مجتمعنا يرحب بالجميع</p>
          </div>

          <div class="bg-[#F7F1E9] p-8 rounded-2xl shadow-sm border border-[#E6D5C3]">
            <div class="text-5xl text-[#795548] font-extrabold mb-3">
              {{ requestsStore.requests.length }}
            </div>
            <h3 class="font-bold text-lg text-[#4B3428]">طلب تبادل</h3>
            <p class="text-[#8A7463] text-xs mt-1">فرص مستمرة للتعلم</p>
          </div>
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-6 py-20">
      <div class="text-center mb-12">
        <span class="text-[#795548] font-bold text-sm">رحلة التعلم</span>
        <h2 class="text-3xl font-black text-[#4B3428] mt-3">كيف يعمل تبادل المهارات؟</h2>
        <p class="text-[#8A7463] mt-3">ثلاث خطوات بسيطة لتبدأ رحلتك في تبادل المعرفة.</p>
      </div>

      <div class="grid md:grid-cols-3 gap-8">
        <div
          class="bg-white rounded-2xl overflow-hidden border border-[#E6D5C3] shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
        >
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=85"
            alt="طلاب يتعاونون في التعلم"
            class="w-full h-52 object-cover"
          />
          <div class="p-6 text-center">
            <div class="text-2xl font-black text-[#795548] mb-3">①</div>
            <h3 class="font-bold text-lg text-[#4B3428] mb-3">أضف مهاراتك</h3>
            <p class="text-[#8A7463] text-sm leading-7">
              سجّل ما تتقنه وحدد ما ترغب في تعلمه من مهارات جديدة.
            </p>
          </div>
        </div>

        <div
          class="bg-white rounded-2xl overflow-hidden border border-[#E6D5C3] shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
        >
          <img
            src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=85"
            alt="أشخاص يتبادلون الأفكار"
            class="w-full h-52 object-cover"
          />
          <div class="p-6 text-center">
            <div class="text-2xl font-black text-[#795548] mb-3">②</div>
            <h3 class="font-bold text-lg text-[#4B3428] mb-3">أرسل طلب التبادل</h3>
            <p class="text-[#8A7463] text-sm leading-7">
              تصفح الخبرات المتاحة وقدم عرضًا بالمهارة المقابلة التي ستعلمها.
            </p>
          </div>
        </div>

        <div
          class="bg-white rounded-2xl overflow-hidden border border-[#E6D5C3] shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
        >
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=85"
            alt="فريق يتعلم ويعمل معًا"
            class="w-full h-52 object-cover"
          />
          <div class="p-6 text-center">
            <div class="text-2xl font-black text-[#795548] mb-3">③</div>
            <h3 class="font-bold text-lg text-[#4B3428] mb-3">تعلّم وقيّم</h3>
            <p class="text-[#8A7463] text-sm leading-7">
              ابدأ جلسات التعلم المشترك مع شريكك ثم قيّم تجربة التبادل.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useSkillsStore } from '../stores/skills'
import { useRequestsStore } from '../stores/requests'

const skillsStore = useSkillsStore()
const requestsStore = useRequestsStore()

onMounted(() => {
  skillsStore.fetchSkills()
  requestsStore.fetchRequests()
})
</script>
