
<template>
  <div>
    <section class="relative overflow-hidden border-b border-gray-100">
      <div
        class="absolute inset-0 bg-cover bg-center opacity-30"
        style="background-image: url('https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=85')"
      ></div>

      <div class="absolute inset-0 bg-white/50"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-6 py-16 md:py-20 grid md:grid-cols-2 gap-12 items-center">
        <div class="text-center md:text-right">
          <span class="inline-block bg-blue-50 text-brandPrimary text-xs font-bold px-4 py-2 rounded-full mb-6 border border-blue-100">
            مجتمع تعاوني لتبادل المعرفة
          </span>

          <h1 class="text-4xl md:text-5xl font-black text-brandDark mb-6 leading-tight">
            علّم مهارة تتقنها، واكتسب
            <span class="text-brandPrimary">مهارة تطمح لها!</span>
          </h1>

          <p class="text-brandMuted text-base leading-8 mb-8">
            منصة SkillSwap توفر بيئة إلكترونية منظمة تجمع أصحاب المهارات
            والراغبين في تعلمها لتبادل الخبرات وبناء مجتمع معرفي متعاون.
          </p>

          <div class="flex justify-center md:justify-start gap-4 flex-wrap">
            <router-link
              to="/explore"
              class="bg-brandPrimary text-white font-bold px-7 py-3 rounded-xl hover:bg-blue-700 shadow-md transition"
            >
              استعراض المهارات
            </router-link>

            <router-link
              to="/auth"
              class="bg-white border border-gray-300 text-brandDark font-bold px-7 py-3 rounded-xl hover:bg-gray-50 transition"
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
            <p class="text-brandDark font-bold text-sm">
              نتعلم معًا وننجح معًا
            </p>
            <p class="text-brandMuted text-xs mt-1">
              المعرفة تنمو بالمشاركة
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="bg-white py-16">
      <div class="max-w-7xl mx-auto px-6">
        <h2 class="text-2xl font-black text-center text-brandDark mb-10">
          نظرة على مجتمعنا
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div class="bg-brandBg p-8 rounded-2xl shadow-sm border border-gray-100">
            <div class="text-5xl text-brandPrimary font-extrabold mb-3">
              {{ skillsStore.skills.length }}
            </div>
            <h3 class="font-bold text-lg text-brandDark">مهارة متاحة</h3>
            <p class="text-brandMuted text-xs mt-1">تنمو يومًا بعد يوم!</p>
          </div>

          <div class="bg-brandBg p-8 rounded-2xl shadow-sm border border-gray-100">
            <div class="text-5xl text-brandPrimary font-extrabold mb-3">
              150+
            </div>
            <h3 class="font-bold text-lg text-brandDark">عضو مسجل</h3>
            <p class="text-brandMuted text-xs mt-1">مجتمعنا يرحب بالجميع</p>
          </div>

          <div class="bg-brandBg p-8 rounded-2xl shadow-sm border border-gray-100">
            <div class="text-5xl text-brandPrimary font-extrabold mb-3">
              {{ requestsStore.requests.length }}
            </div>
            <h3 class="font-bold text-lg text-brandDark">طلب تبادل</h3>
            <p class="text-brandMuted text-xs mt-1">فرص مستمرة للتعلم</p>
          </div>
        </div>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-6 py-20">
      <div class="text-center mb-12">
        <span class="text-brandPrimary font-bold text-sm">رحلة التعلم</span>
        <h2 class="text-3xl font-black text-brandDark mt-3">
          كيف يعمل تبادل المهارات؟
        </h2>
        <p class="text-brandMuted mt-3">
          ثلاث خطوات بسيطة لتبدأ رحلتك في تبادل المعرفة.
        </p>
      </div>

      <div class="grid md:grid-cols-3 gap-8">
        <div class="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=85"
            alt="طلاب يتعاونون في التعلم"
            class="w-full h-52 object-cover"
          />
          <div class="p-6 text-center">
            <div class="text-2xl font-black text-brandPrimary mb-3">①</div>
            <h3 class="font-bold text-lg text-brandDark mb-3">أضف مهاراتك</h3>
            <p class="text-brandMuted text-sm leading-7">
              سجّل ما تتقنه وحدد ما ترغب في تعلمه من مهارات جديدة.
            </p>
          </div>
        </div>

        <div class="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
          <img
            src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=85"
            alt="أشخاص يتبادلون الأفكار"
            class="w-full h-52 object-cover"
          />
          <div class="p-6 text-center">
            <div class="text-2xl font-black text-brandPrimary mb-3">②</div>
            <h3 class="font-bold text-lg text-brandDark mb-3">أرسل طلب التبادل</h3>
            <p class="text-brandMuted text-sm leading-7">
              تصفح الخبرات المتاحة وقدم عرضًا بالمهارة المقابلة التي ستعلمها.
            </p>
          </div>
        </div>

        <div class="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=85"
            alt="فريق يتعلم ويعمل معًا"
            class="w-full h-52 object-cover"
          />
          <div class="p-6 text-center">
            <div class="text-2xl font-black text-brandPrimary mb-3">③</div>
            <h3 class="font-bold text-lg text-brandDark mb-3">تعلّم وقيّم</h3>
            <p class="text-brandMuted text-sm leading-7">
              ابدأ جلسات التعلم المشترك مع شريكك ثم قيّم تجربة التبادل.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useSkillsStore } from '../stores/skills';
import { useRequestsStore } from '../stores/requests';

const skillsStore = useSkillsStore();
const requestsStore = useRequestsStore();

onMounted(() => {
  skillsStore.fetchSkills();
  requestsStore.fetchRequests();
});
</script>
