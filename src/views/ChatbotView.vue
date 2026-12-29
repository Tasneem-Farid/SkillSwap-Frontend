<template>
  <div class="min-h-screen bg-[#F7F1E9] py-10 px-4" dir="rtl">
    <div class="max-w-4xl mx-auto">
      <!-- العنوان -->
      <div class="text-center mb-8">
        <div
          class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#795548] text-white flex items-center justify-center text-3xl shadow-lg"
        >
          ✦
        </div>

        <h1 class="text-3xl font-black text-[#4B3428] mb-2">المساعد الذكي</h1>

        <p class="text-[#8A7463]">
          احكيلي شو المهارة اللي حاب تتعلمها، وبساعدك تلاقيها على SkillSwap.
        </p>
      </div>

      <!-- المحادثة -->
      <div class="bg-white rounded-3xl shadow-sm border border-[#E6D5C3] overflow-hidden">
        <div class="bg-[#795548] text-white p-5 flex items-center gap-3">
          <div class="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center text-xl">
            ✦
          </div>

          <div>
            <h2 class="font-bold">مساعد SkillSwap</h2>
            <p class="text-xs text-white/80">مساعد البحث عن المهارات</p>
          </div>
        </div>

        <!-- الرسائل -->
        <div ref="messagesContainer" class="h-[430px] overflow-y-auto p-5 space-y-5 bg-[#FCFAF7]">
          <div
            v-for="(message, index) in messages"
            :key="index"
            class="flex"
            :class="message.sender === 'user' ? 'justify-start' : 'justify-end'"
          >
            <div
              class="max-w-[85%] rounded-2xl px-4 py-3"
              :class="
                message.sender === 'user'
                  ? 'bg-[#795548] text-white rounded-bl-sm'
                  : 'bg-[#E6D5C3] text-[#4B3428] rounded-br-sm'
              "
            >
              <p class="text-sm leading-7 whitespace-pre-line">
                {{ message.text }}
              </p>

              <!-- نتائج المهارات -->
              <div v-if="message.skills && message.skills.length" class="mt-4 space-y-3">
                <div
                  v-for="skill in message.skills"
                  :key="skill.id"
                  class="bg-white rounded-xl p-4 border border-[#E6D5C3] text-[#4B3428]"
                >
                  <h3 class="font-bold text-base mb-2">
                    {{ skill.title }}
                  </h3>

                  <p v-if="skill.category" class="text-xs text-[#795548] font-bold mb-2">
                    {{ skill.category }}
                  </p>

                  <p v-if="skill.description" class="text-sm text-[#8A7463] leading-6 mb-3">
                    {{ skill.description }}
                  </p>

                  <div
                    class="flex items-center justify-between gap-2 border-t border-[#F0E6DC] pt-3"
                  >
                    <span class="text-xs text-[#8A7463]">
                      صاحب المهارة:
                      <strong class="text-[#4B3428]">
                        {{ skill.user?.name || 'مستخدم SkillSwap' }}
                      </strong>
                    </span>

                    <router-link
                      v-if="skill.user?.id"
                      :to="{
                        name: 'profile',
                        params: { id: skill.user.id },
                      }"
                      class="text-xs font-bold text-[#795548] hover:underline"
                    >
                      عرض الملف الشخصي
                    </router-link>
                  </div>
                </div>
              </div>

              <p v-if="message.total !== undefined" class="text-xs mt-3 font-bold">
                عدد المهارات المطابقة: {{ message.total }}
              </p>
            </div>
          </div>

          <!-- التحميل -->
          <div v-if="loading" class="flex justify-end">
            <div class="bg-[#E6D5C3] text-[#4B3428] px-5 py-3 rounded-2xl text-sm">
              جاري البحث عن المهارات...
            </div>
          </div>
        </div>

        <!-- حقل الكتابة -->
        <div class="p-4 border-t border-[#E6D5C3] bg-white">
          <form @submit.prevent="sendMessage" class="flex gap-3">
            <input
              v-model="inputMessage"
              type="text"
              maxlength="500"
              placeholder="مثلاً: بدي أتعلم تصميم الشعارات..."
              class="flex-1 min-w-0 border border-[#E6D5C3] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#795548] focus:ring-2 focus:ring-[#795548]/10"
              :disabled="loading"
            />

            <button
              type="submit"
              :disabled="loading || inputMessage.trim().length < 2"
              class="bg-[#795548] text-white px-6 rounded-xl font-bold text-sm hover:bg-[#4B3428] transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              إرسال
            </button>
          </form>

          <p class="text-[11px] text-[#A67C62] mt-2">اكتب اسم المهارة أو اشرح شو حاب تتعلم.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import apiClient from '../api/axios'

const inputMessage = ref('')
const loading = ref(false)
const messagesContainer = ref(null)

const messages = ref([
  {
    sender: 'assistant',
    text: 'أهلًا وسهلًا فيك! 👋\nأنا مساعد SkillSwap. احكيلي شو المهارة اللي حاب تتعلمها، ورح أبحثلك عن المهارات المتاحة على المنصة.',
  },
])

const scrollToBottom = async () => {
  await nextTick()

  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

const sendMessage = async () => {
  const message = inputMessage.value.trim()

  if (message.length < 2 || loading.value) return

  messages.value.push({
    sender: 'user',
    text: message,
  })

  inputMessage.value = ''
  loading.value = true

  await scrollToBottom()

  try {
    const response = await apiClient.post('/chatbot/search', {
      message,
    })

    const data = response.data

    messages.value.push({
      sender: 'assistant',
      text: data.reply || 'تم البحث عن المهارات.',
      skills: Array.isArray(data.skills) ? data.skills : [],
      total: Number(data.total ?? 0),
    })
  } catch (error) {
    let errorMessage = 'حدث خطأ أثناء البحث. حاول مرة ثانية.'

    if (error.response?.status === 401) {
      errorMessage = 'انتهت جلسة تسجيل الدخول. سجّل دخولك مرة ثانية.'
    } else if (error.response?.status === 422) {
      errorMessage = 'الرسالة غير صالحة. اكتب طلبًا أطول قليلًا.'
    } else if (!error.response) {
      errorMessage = 'تعذر الاتصال بالخادم. تأكد من اتصال الباك إند.'
    }

    messages.value.push({
      sender: 'assistant',
      text: errorMessage,
    })
  } finally {
    loading.value = false
    await scrollToBottom()
  }
}
</script>
