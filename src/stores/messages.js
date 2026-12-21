
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import apiClient from '../api/axios';
import { useAuthStore } from './auth';
import { useRequestsStore } from './requests';

// تحويل المرفق إلى ملف قابل للإرسال
const convertToFile = async (attachment) => {
  if (attachment instanceof File) {
    return attachment;
  }

  if (attachment.file instanceof File) {
    return attachment.file;
  }

  if (attachment.data) {
    const response = await fetch(attachment.data);
    const blob = await response.blob();

    return new File(
      [blob],
      attachment.name || 'attachment',
      { type: attachment.type || blob.type }
    );
  }

  throw new Error('تعذر قراءة أحد المرفقات.');
};

// إصلاح البايتات الزائدة قبل توقيع صورة PNG
const cleanAttachmentBlob = async (blob) => {
  const bytes = new Uint8Array(await blob.slice(0, 16).arrayBuffer());

  const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
  const extraPrefix = [10, 13, 10];

  const hasExtraPrefix = extraPrefix.every(
    (byte, index) => bytes[index] === byte
  );

  const hasPngSignature = pngSignature.every(
    (byte, index) => bytes[index + 3] === byte
  );

  if (blob.type === 'image/png' && hasExtraPrefix && hasPngSignature) {
    return blob.slice(3, blob.size, blob.type);
  }

  return blob;
};

// جلب المرفق من Laravel باستخدام التوكن
const loadAttachment = async (file) => {
  const downloadUrl = file.download_url;

  let displayUrl = null;

  if (downloadUrl) {
    const response = await apiClient.get(downloadUrl, {
      responseType: 'blob'
    });

    if (!(response.data instanceof Blob) || response.data.size === 0) {
      throw new Error('تعذر تحميل محتوى المرفق.');
    }

    const cleanBlob = await cleanAttachmentBlob(response.data);

    displayUrl = URL.createObjectURL(cleanBlob);

    console.log('المرفق بعد المعالجة:', {
      name: file.file_name,
      type: cleanBlob.type,
      size: cleanBlob.size,
      url: displayUrl
    });
  }

  return {
    id: file.id,
    name: file.file_name,
    type: file.mime_type,
    size: file.file_size,
    url: displayUrl,
    data: displayUrl,
    downloadUrl
  };
};

// تحويل رسالة Laravel إلى الشكل المستخدم في Vue
const formatMessage = async (message) => {
  const attachments = await Promise.all(
    (message.attachments || []).map(loadAttachment)
  );

  return {
    id: message.id,
    requestId: message.request_id,
    senderId: message.sender_id,
    senderName: message.sender?.name || '',
    content: message.content || '',
    attachments,
    createdAt: message.created_at
  };
};

export const useMessagesStore = defineStore('messages', () => {
  const messages = ref([]);
  const activeRequestId = ref(null);
  const activeRequest = ref(null);
  const loading = ref(false);
  const sending = ref(false);

  const authStore = useAuthStore();
  const requestsStore = useRequestsStore();

  // رسائل المحادثة الحالية
  const activeMessages = computed(() => {
    return messages.value
      .filter(message =>
        String(message.requestId) === String(activeRequestId.value)
      )
      .sort((a, b) =>
        new Date(a.createdAt) - new Date(b.createdAt)
      );
  });

  // البحث عن طلب التبادل
  const findRequest = (requestId) => {
    const allRequests = [
      ...(requestsStore.incomingRequests || []),
      ...(requestsStore.outgoingRequests || [])
    ];

    return allRequests.find(
      request => String(request.id) === String(requestId)
    );
  };

  // فتح المحادثة
  const openConversation = async (requestId) => {
    if (!authStore.user) {
      throw new Error('يجب تسجيل الدخول أولاً.');
    }

    const request = findRequest(requestId);

    if (!request || request.status !== 'accepted') {
      throw new Error('المحادثة غير متاحة قبل قبول طلب التبادل.');
    }

    const currentUserId = String(authStore.user.id);

    const isParticipant =
      currentUserId === String(request.senderId) ||
      currentUserId === String(request.receiverId);

    if (!isParticipant) {
      throw new Error('ليس لديك صلاحية الوصول إلى هذه المحادثة.');
    }

    loading.value = true;

    try {
      const response = await apiClient.get(
        `/exchange-requests/${requestId}/messages`
      );

      const loadedMessages = await Promise.all(
        (response.data.messages || []).map(formatMessage)
      );

      activeRequestId.value = requestId;
      activeRequest.value = request;
      messages.value = loadedMessages;

      return request;
    } catch (error) {
      console.error('خطأ تحميل المحادثة:', error);

      throw new Error(
        error.response?.data?.message ||
        error.message ||
        'تعذر تحميل المحادثة. حاولي مرة أخرى.'
      );
    } finally {
      loading.value = false;
    }
  };

  // إرسال رسالة أو مرفقات
  const sendMessage = async (
    requestId,
    content = '',
    attachments = []
  ) => {
    const text = String(content || '').trim();

    if (!text && attachments.length === 0) {
      throw new Error('اكتبي رسالة أو أرفقي ملفًا أولاً.');
    }

    if (String(requestId) !== String(activeRequestId.value)) {
      throw new Error('افتحي المحادثة أولاً.');
    }

    if (!authStore.user || !activeRequest.value) {
      throw new Error('تعذر تحديد بيانات المحادثة.');
    }

    if (sending.value) {
      return null;
    }

    sending.value = true;

    try {
      const formData = new FormData();

      if (text) {
        formData.append('content', text);
      }

      for (const attachment of attachments) {
        const file = await convertToFile(attachment);
        formData.append('attachments[]', file);
      }

      const response = await apiClient.post(
        `/exchange-requests/${requestId}/messages`,
        formData
      );

      const newMessage = await formatMessage(response.data.data);

      messages.value.push(newMessage);

      return newMessage;
    } catch (error) {
      console.error('خطأ إرسال الرسالة:', error);

      throw new Error(
        error.response?.data?.message ||
        error.message ||
        'تعذر إرسال الرسالة. حاولي مرة أخرى.'
      );
    } finally {
      sending.value = false;
    }
  };

  // تنظيف روابط الملفات المؤقتة
  const closeConversation = () => {
    messages.value.forEach(message => {
      message.attachments.forEach(file => {
        if (file.url) {
          URL.revokeObjectURL(file.url);
        }
      });
    });

    activeRequestId.value = null;
    activeRequest.value = null;
    messages.value = [];
  };

  return {
    messages,
    activeRequestId,
    activeRequest,
    activeMessages,
    loading,
    sending,
    openConversation,
    sendMessage,
    closeConversation
  };
});
