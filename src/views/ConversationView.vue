
<template>
  <div class="conversation-page" dir="rtl">
    <div class="conversation-card">

      <!-- Header -->
      <header class="chat-header">
        <div class="header-decoration"></div>

        <div class="user-info">
          <div class="avatar-wrapper">
            <div class="user-avatar">
              {{ otherUserName?.charAt(0) || 'م' }}
            </div>
            <span class="online-indicator"></span>
          </div>

          <div class="user-details">
            <h1>{{ otherUserName || 'محادثة تبادل المهارات' }}</h1>
            <p>
              <span class="status-dot"></span>
              مساحة لتبادل المعرفة والمهارات
            </p>
          </div>
        </div>

        <router-link
          to="/requests"
          class="back-link"
          @click="messagesStore.closeConversation()"
        >
          <span>العودة للطلبات</span>
          <span class="back-arrow">←</span>
        </router-link>
      </header>

      <!-- Messages -->
      <main ref="messagesContainer" class="messages-area">

        <div v-if="messagesStore.loading" class="state-message">
          <div class="loader"></div>
          <p>جاري تحميل المحادثة...</p>
        </div>

        <div
          v-else-if="messagesStore.activeMessages.length === 0"
          class="state-message"
        >
          <div class="empty-icon">✉</div>
          <h3>ابدأ المحادثة</h3>
          <p>كل تبادل للمعرفة يبدأ بخطوة بسيطة.</p>
        </div>

        <div v-else class="messages-list">

          <div
            v-for="message in messagesStore.activeMessages"
            :key="message.id"
            class="message-row"
            :class="String(message.senderId) === String(authStore.user?.id)
              ? 'mine'
              : 'theirs'"
          >
            <div
              class="message-bubble"
              :class="String(message.senderId) === String(authStore.user?.id)
                ? 'mine-bubble'
                : 'theirs-bubble'"
            >
              <p class="sender-name">
                {{ message.senderName }}
              </p>

              <p
                v-if="message.content"
                class="message-text"
              >
                {{ message.content }}
              </p>

              <!-- Attachments -->
              <div
                v-if="message.attachments?.length"
                class="attachments-list"
              >
                <div
                  v-for="file in message.attachments"
                  :key="file.id || file.name"
                >
                  <a
                    v-if="file.type?.startsWith('image/')"
                    :href="file.url || file.data"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="image-attachment"
                  >
                    <img
                      :src="file.url || file.data"
                      :alt="file.name"
                    />
                    <span>{{ file.name }}</span>
                  </a>

                  <a
                    v-else
                    :href="file.url || file.data"
                    :download="file.name"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="file-attachment"
                  >
                    <span class="file-icon">↗</span>

                    <span class="file-info">
                      <strong>{{ file.name }}</strong>
                      <small>{{ formatSize(file.size) }}</small>
                    </span>
                  </a>
                </div>
              </div>

              <div class="message-time">
                {{ formatTime(message.createdAt) }}
              </div>
            </div>
          </div>

        </div>
      </main>

      <!-- Selected files -->
      <section
        v-if="selectedFiles.length"
        class="selected-files"
      >
        <div class="selected-header">
          <p>
            المرفقات المحددة
            <span class="files-count">{{ selectedFiles.length }}</span>
          </p>

          <button
            type="button"
            @click="selectedFiles = []"
            :disabled="messagesStore.sending"
          >
            إزالة الكل
          </button>
        </div>

        <div class="selected-list">
          <div
            v-for="(file, index) in selectedFiles"
            :key="index"
            class="selected-file"
          >
            <img
              v-if="file.preview"
              :src="file.preview"
              alt="معاينة الملف"
            />

            <div v-else class="file-placeholder">FILE</div>

            <div class="selected-file-info">
              <span>{{ file.name }}</span>
              <small>{{ formatSize(file.size) }}</small>
            </div>

            <button
              type="button"
              @click="removeFile(index)"
              :disabled="messagesStore.sending"
              aria-label="إزالة الملف"
            >
              ×
            </button>
          </div>
        </div>
      </section>

      <!-- Composer -->
      <form @submit.prevent="send" class="composer-wrapper">
        <div class="message-composer">

          <label
            class="attach-button"
            title="إرفاق ملف"
            :class="{ disabled: isReadingFiles || messagesStore.sending }"
          >
            <input
              ref="fileInput"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
              class="hidden"
              :disabled="isReadingFiles || messagesStore.sending"
              @change="handleFiles"
            />
            <span>＋</span>
          </label>

          <input
            v-model="newMessage"
            type="text"
            placeholder="اكتبي رسالتك هنا..."
            class="message-input"
            :disabled="messagesStore.sending"
          />

          <button
            type="submit"
            class="send-button"
            :disabled="isReadingFiles || messagesStore.sending || (!newMessage.trim() && selectedFiles.length === 0)"
          >
            <span v-if="messagesStore.sending">...</span>
            <template v-else>
              <span>إرسال</span>
              <span class="send-icon">➤</span>
            </template>
          </button>

        </div>

        <p class="composer-note">
          يمكنك إرفاق حتى 5 ملفات، بحجم أقصى 2 ميجابايت للملف الواحد.
        </p>
      </form>

    </div>
  </div>
</template>

<script setup>
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  nextTick,
  watch
} from 'vue';

import { useRoute, useRouter } from 'vue-router';
import { useMessagesStore } from '../stores/messages';
import { useAuthStore } from '../stores/auth';
import { useUiStore } from '../stores/ui';

const route = useRoute();
const router = useRouter();

const messagesStore = useMessagesStore();
const authStore = useAuthStore();
const uiStore = useUiStore();

const newMessage = ref('');
const selectedFiles = ref([]);
const isReadingFiles = ref(false);

const fileInput = ref(null);
const messagesContainer = ref(null);
const conversationRequest = ref(null);

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const MAX_FILES = 5;

const otherUserName = computed(() => {
  const request = conversationRequest.value;

  if (!request) return '';

  return String(request.senderId) === String(authStore.user?.id)
    ? request.receiverName
    : request.senderName;
});

const formatTime = (date) => {
  if (!date) return '';

  return new Date(date).toLocaleString('ar', {
    dateStyle: 'short',
    timeStyle: 'short'
  });
};

const formatSize = (size) => {
  if (!size) return '0 كيلوبايت';

  return size < 1024 * 1024
    ? `${(size / 1024).toFixed(1)} كيلوبايت`
    : `${(size / (1024 * 1024)).toFixed(2)} ميجابايت`;
};

// Read file for preview
const readFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve({
        file,
        name: file.name,
        type: file.type,
        size: file.size,
        preview: file.type.startsWith('image/')
          ? reader.result
          : null
      });
    };

    reader.onerror = () => {
      reject(new Error(`تعذرت قراءة الملف ${file.name}`));
    };

    reader.readAsDataURL(file);
  });
};

// Handle file selection
const handleFiles = async (event) => {
  const files = Array.from(event.target.files || []);

  event.target.value = '';

  if (selectedFiles.value.length + files.length > MAX_FILES) {
    uiStore.showToast('يمكن إرفاق 5 ملفات كحد أقصى.', 'error');
    return;
  }

  const validFiles = files.filter(file => {
    const allowed =
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt)$/i.test(file.name);

    if (!allowed) {
      uiStore.showToast(`نوع الملف ${file.name} غير مدعوم.`, 'error');
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      uiStore.showToast(
        `حجم الملف ${file.name} أكبر من 2 ميجابايت.`,
        'error'
      );
      return false;
    }

    return true;
  });

  if (!validFiles.length) return;

  isReadingFiles.value = true;

  try {
    const attachments = await Promise.all(
      validFiles.map(file => readFile(file))
    );

    selectedFiles.value.push(...attachments);

    uiStore.showToast('تم تجهيز المرفقات بنجاح.', 'success');
  } catch (error) {
    uiStore.showToast(error.message, 'error');
  } finally {
    isReadingFiles.value = false;
  }
};

const removeFile = (index) => {
  selectedFiles.value.splice(index, 1);
};

// Scroll to latest message
const scrollToBottom = async (smooth = false) => {
  await nextTick();

  if (!messagesContainer.value) return;

  const container = messagesContainer.value;

  container.scrollTo({
    top: container.scrollHeight,
    behavior: smooth ? 'smooth' : 'auto'
  });
};

// Watch new messages
watch(
  () => messagesStore.activeMessages.length,
  async (newLength, oldLength) => {
    if (newLength > oldLength) {
      await scrollToBottom(true);
    }
  },
  { flush: 'post' }
);

// Send message
const send = async () => {
  if (isReadingFiles.value || messagesStore.sending) return;

  const text = newMessage.value.trim();

  if (!text && selectedFiles.value.length === 0) return;

  try {
    const attachments = selectedFiles.value.map(item => item.file);

    await messagesStore.sendMessage(
      route.params.requestId,
      text,
      attachments
    );

    newMessage.value = '';
    selectedFiles.value = [];

    await scrollToBottom(true);

    uiStore.showToast('تم إرسال الرسالة بنجاح.', 'success');
  } catch (error) {
    uiStore.showToast(
      error.message || 'تعذر إرسال الرسالة.',
      'error'
    );
  }
};

// Open conversation
onMounted(async () => {
  try {
    conversationRequest.value = await messagesStore.openConversation(
      route.params.requestId
    );

    await nextTick();
    await scrollToBottom(false);

  } catch (error) {
    uiStore.showToast(
      error.message || 'تعذر فتح المحادثة.',
      'error'
    );

    router.replace('/requests');
  }
});

// Close conversation
onBeforeUnmount(() => {
  messagesStore.closeConversation();
});
</script>

<style scoped>
.conversation-page {
  min-height: 80vh;
  padding: 35px 18px;
  background:
    radial-gradient(circle at 10% 10%, rgba(65, 125, 190, 0.07), transparent 27%),
    radial-gradient(circle at 90% 90%, rgba(85, 145, 210, 0.06), transparent 25%),
    #f3f6fb;
  color: #263b55;
}

.conversation-card {
  max-width: 1050px;
  margin: 0 auto;
  background: #fff;
  border: 1px solid #e5ebf3;
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 14px 45px rgba(37, 70, 110, 0.09);
}

/* Header */
.chat-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 23px 28px;
  background: linear-gradient(115deg, #fff 15%, #f1f6fd 100%);
  border-bottom: 1px solid #e9eef5;
  overflow: hidden;
}

.header-decoration {
  position: absolute;
  left: -35px;
  top: -65px;
  width: 180px;
  height: 180px;
  border: 25px solid rgba(67, 121, 181, 0.045);
  border-radius: 50%;
  pointer-events: none;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
  z-index: 1;
}

.avatar-wrapper {
  position: relative;
  flex-shrink: 0;
}

.user-avatar {
  width: 53px;
  height: 53px;
  border-radius: 18px;
  background: linear-gradient(145deg, #477fb9, #285783);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
  font-weight: 800;
  box-shadow: 0 5px 13px rgba(49, 95, 149, 0.2);
}

.online-indicator {
  position: absolute;
  width: 12px;
  height: 12px;
  background: #36b889;
  border: 2px solid #fff;
  border-radius: 50%;
  bottom: -2px;
  left: -2px;
}

.user-details h1 {
  font-size: 16px;
  font-weight: 800;
  color: #263e59;
}

.user-details p {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  color: #8796a9;
  margin-top: 6px;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #477fb9;
}

.back-link {
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 15px;
  border: 1px solid #e0e8f2;
  border-radius: 11px;
  background: rgba(255,255,255,0.8);
  font-size: 11px;
  color: #526e8d;
  font-weight: 700;
  transition: all 0.25s;
  white-space: nowrap;
}

.back-link:hover {
  background: #315f95;
  color: #fff;
  border-color: #315f95;
  transform: translateX(-3px);
}

.back-arrow {
  font-size: 17px;
}

/* Messages */
.messages-area {
  height: 62vh;
  min-height: 420px;
  max-height: 700px;
  overflow-y: auto;
  padding: 30px;
  background:
    radial-gradient(circle at 20% 25%, rgba(68, 126, 188, 0.035) 0 2px, transparent 3px),
    #f8fafd;
  background-size: 30px 30px;
  scroll-behavior: smooth;
}

.messages-area::-webkit-scrollbar {
  width: 6px;
}

.messages-area::-webkit-scrollbar-thumb {
  background: #d5dfeb;
  border-radius: 10px;
}

.messages-area::-webkit-scrollbar-thumb:hover {
  background: #aebfd2;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 19px;
}

.message-row {
  display: flex;
  width: 100%;
  animation: messageAppear 0.25s ease;
}

@keyframes messageAppear {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-row.mine {
  justify-content: flex-start;
}

.message-row.theirs {
  justify-content: flex-end;
}

.message-bubble {
  max-width: 70%;
  min-width: 115px;
  padding: 13px 17px 10px;
  border-radius: 18px;
  overflow-wrap: anywhere;
  box-shadow: 0 3px 10px rgba(40, 65, 95, 0.055);
}

.mine-bubble {
  background: linear-gradient(140deg, #477fb9, #315f95);
  color: #fff;
  border-bottom-right-radius: 5px;
}

.theirs-bubble {
  background: #fff;
  color: #344a63;
  border: 1px solid #e9eef5;
  border-bottom-left-radius: 5px;
}

.sender-name {
  font-size: 10px;
  font-weight: 800;
  margin-bottom: 7px;
  opacity: 0.75;
}

.message-text {
  font-size: 13px;
  line-height: 1.95;
  white-space: pre-wrap;
  word-break: break-word;
}

.message-time {
  text-align: left;
  font-size: 9px;
  margin-top: 8px;
  opacity: 0.7;
}

/* Attachments */
.attachments-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 11px;
}

.image-attachment {
  display: block;
  max-width: 100%;
}

.image-attachment img {
  max-width: 100%;
  max-height: 260px;
  object-fit: contain;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.2);
}

.image-attachment span {
  display: block;
  font-size: 10px;
  margin-top: 6px;
  text-decoration: underline;
}

.file-attachment {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.055);
  transition: background 0.2s;
}

.theirs-bubble .file-attachment {
  background: #f0f5fa;
}

.file-attachment:hover {
  background: rgba(0, 0, 0, 0.1);
}

.file-icon {
  width: 37px;
  height: 37px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.theirs-bubble .file-icon {
  background: #dce9f6;
  color: #315f95;
}

.file-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.file-info strong {
  font-size: 11px;
  overflow-wrap: anywhere;
}

.file-info small {
  font-size: 9px;
  opacity: 0.7;
}

/* Loading and empty states */
.state-message {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #8c9aab;
}

.state-message h3 {
  color: #344c68;
  font-size: 16px;
  font-weight: 800;
  margin-top: 15px;
}

.state-message p {
  font-size: 12px;
  margin-top: 8px;
}

.empty-icon {
  width: 66px;
  height: 66px;
  border-radius: 21px;
  background: #eaf1fa;
  color: #3973aa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 27px;
  box-shadow: 0 7px 18px rgba(49, 95, 149, 0.08);
}

.loader {
  width: 30px;
  height: 30px;
  border: 3px solid #e4ebf3;
  border-top-color: #3973aa;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Selected files */
.selected-files {
  padding: 16px 25px;
  border-top: 1px solid #e9eef5;
  background: #fff;
}

.selected-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 13px;
}

.selected-header p {
  font-size: 12px;
  font-weight: 800;
  color: #344b65;
}

.files-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-right: 5px;
  border-radius: 50%;
  background: #eaf1fa;
  color: #315f95;
  font-size: 10px;
}

.selected-header button {
  font-size: 11px;
  color: #c65d68;
  font-weight: 700;
}

.selected-list {
  display: flex;
  flex-wrap: wrap;
  gap: 11px;
}

.selected-file {
  position: relative;
  width: 120px;
  padding: 8px;
  background: #f8fafd;
  border: 1px solid #e6edf5;
  border-radius: 12px;
}

.selected-file img,
.file-placeholder {
  width: 100%;
  height: 70px;
  object-fit: cover;
  border-radius: 8px;
}

.file-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eaf0f7;
  color: #547493;
  font-size: 11px;
  font-weight: 800;
}

.selected-file-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
  min-width: 0;
}

.selected-file-info span {
  font-size: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #40556e;
}

.selected-file-info small {
  color: #929dad;
  font-size: 9px;
}

.selected-file > button {
  position: absolute;
  top: -7px;
  left: -7px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #fff;
  color: #c65d68;
  border: 1px solid #eadada;
  font-size: 16px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.08);
}

/* Composer */
.composer-wrapper {
  padding: 17px 23px 13px;
  border-top: 1px solid #e9eef5;
  background: #fff;
}

.message-composer {
  display: flex;
  align-items: center;
  gap: 12px;
}

.attach-button {
  width: 46px;
  height: 46px;
  border: 1px solid #e3eaf2;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #527392;
  background: #f7f9fc;
  cursor: pointer;
  font-size: 25px;
  transition: all 0.25s;
  flex-shrink: 0;
}

.attach-button:hover {
  background: #eaf1fa;
  color: #315f95;
  border-color: #c9d9eb;
  transform: translateY(-2px);
}

.attach-button.disabled {
  opacity: 0.5;
  pointer-events: none;
}

.message-input {
  height: 48px;
  flex: 1;
  min-width: 0;
  background: #f7f9fc;
  border: 1px solid #e9eef5;
  border-radius: 14px;
  padding: 0 17px;
  outline: none;
  font-size: 12px;
  color: #344a63;
  transition: all 0.25s;
}

.message-input:focus {
  border-color: #9bb9da;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(59, 113, 170, 0.08);
}

.message-input::placeholder {
  color: #9ba9b9;
}

.send-button {
  height: 46px;
  min-width: 105px;
  padding: 0 17px;
  border-radius: 14px;
  background: linear-gradient(135deg, #477fb9, #315f95);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  font-size: 12px;
  font-weight: 800;
  box-shadow: 0 5px 13px rgba(49, 95, 149, 0.19);
  transition: all 0.25s;
  flex-shrink: 0;
}

.send-button:hover:not(:disabled) {
  background: linear-gradient(135deg, #376da8, #244e7c);
  transform: translateY(-2px);
  box-shadow: 0 7px 17px rgba(49, 95, 149, 0.25);
}

.send-button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
}

.send-icon {
  font-size: 14px;
}

.composer-note {
  padding-top: 11px;
  text-align: center;
  font-size: 10px;
  color: #9aa8b8;
}

/* Responsive */
@media (max-width: 640px) {
  .conversation-page {
    padding: 12px 8px;
  }

  .conversation-card {
    border-radius: 15px;
  }

  .chat-header {
    padding: 16px 13px;
    gap: 8px;
  }

  .user-info {
    gap: 10px;
  }

  .user-avatar {
    width: 44px;
    height: 44px;
    border-radius: 14px;
    font-size: 18px;
  }

  .user-details h1 {
    font-size: 13px;
  }

  .user-details p {
    font-size: 9px;
  }

  .back-link {
    padding: 8px 9px;
    font-size: 9px;
    gap: 5px;
  }

  .messages-area {
    height: 65vh;
    min-height: 350px;
    padding: 20px 12px;
  }

  .message-bubble {
    max-width: 86%;
    padding: 11px 13px 9px;
  }

  .message-text {
    font-size: 12px;
  }

  .composer-wrapper {
    padding: 12px 10px 11px;
  }

  .message-composer {
    gap: 7px;
  }

  .attach-button {
    width: 39px;
    height: 43px;
  }

  .message-input {
    height: 44px;
    padding: 0 10px;
    font-size: 11px;
  }

  .send-button {
    min-width: 75px;
    height: 43px;
    padding: 0 9px;
    font-size: 10px;
  }

  .composer-note {
    font-size: 9px;
  }

  .selected-files {
    padding: 13px 12px;
  }
}
</style>
