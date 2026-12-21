
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import apiClient from '../api/axios';
import { useUiStore } from './ui';
import { useAuthStore } from './auth';

export const useRequestsStore = defineStore('requests', () => {
  const requests = ref([]);
  const notifications = ref([]);

  const uiStore = useUiStore();
  const authStore = useAuthStore();

  // تنسيق طلبات التبادل القادمة من Laravel
  const formatRequest = (request) => ({
    ...request,

    senderId: request.sender_id,
    senderName: request.sender?.name || 'مستخدم',

    receiverId: request.receiver_id,
    receiverName: request.receiver?.name || 'مستخدم',

    requestedSkillId: request.requested_skill_id,
    requestedSkill: request.requested_skill?.title || '',

    offeredSkillId: request.offered_skill_id,
    offeredSkill: request.offered_skill?.title || '',

    status: request.status,
    date: request.created_at
  });

  // تنسيق الإشعارات القادمة من Laravel
  const formatNotification = (notification) => ({
    ...notification,

    userId: notification.user_id,
    requestId: notification.request_id,
    isRead: Boolean(notification.is_read),
    createdAt: notification.created_at
  });

  // الإشعارات الخاصة بالمستخدم الحالي
  const userNotifications = computed(() => notifications.value);

  const unreadNotifications = computed(() =>
    userNotifications.value.filter(notification => !notification.isRead)
  );

  const unreadCount = computed(() => unreadNotifications.value.length);

  // الطلبات الواردة
  const incomingRequests = computed(() =>
    requests.value.filter(request =>
      String(request.receiverId) === String(authStore.user?.id)
    )
  );

  // الطلبات الصادرة
  const outgoingRequests = computed(() =>
    requests.value.filter(request =>
      String(request.senderId) === String(authStore.user?.id)
    )
  );

  // عدد الطلبات الواردة قيد الانتظار
  const pendingCount = computed(() =>
    incomingRequests.value.filter(request =>
      request.status === 'pending'
    ).length
  );

  // جلب طلبات التبادل
  const fetchRequests = async () => {
    try {
      const res = await apiClient.get('/exchange-requests');

      requests.value = (res.data.requests || []).map(formatRequest);

      return true;
    } catch (error) {
      console.error('خطأ في جلب طلبات التبادل:', error);

      uiStore.showToast(
        error.response?.data?.message || 'تعذر تحميل طلبات التبادل',
        'error'
      );

      return false;
    }
  };

  // إرسال طلب تبادل جديد
  const createRequest = async (targetSkill, offeredSkillId) => {
    try {
      const res = await apiClient.post('/exchange-requests', {
        requested_skill_id: targetSkill.id,
        offered_skill_id: Number(offeredSkillId)
      });

      await Promise.all([
        fetchRequests(),
        fetchNotifications()
      ]);

      uiStore.showToast(
        res.data.message || 'تم إرسال طلب التبادل بنجاح!',
        'success'
      );

      return true;

    } catch (error) {
      console.error('خطأ في إرسال طلب التبادل:', error);

      const message = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat()[0]
        : error.response?.data?.message || 'تعذر إرسال طلب التبادل';

      uiStore.showToast(message, 'error');

      return false;
    }
  };

  // قبول أو رفض طلب التبادل
  const updateStatus = async (id, status) => {
    try {
      const res = await apiClient.patch(
        `/exchange-requests/${id}/status`,
        { status }
      );

      await Promise.all([
        fetchRequests(),
        fetchNotifications()
      ]);

      uiStore.showToast(
        res.data.message || (
          status === 'accepted'
            ? 'تم قبول الطلب!'
            : 'تم رفض الطلب!'
        ),
        'success'
      );

      return true;

    } catch (error) {
      console.error('خطأ في تحديث حالة الطلب:', error);

      uiStore.showToast(
        error.response?.data?.message || 'تعذر تحديث حالة الطلب',
        'error'
      );

      return false;
    }
  };

  // جلب إشعارات المستخدم من Laravel
  const fetchNotifications = async () => {
    try {
      const res = await apiClient.get('/notifications');

      notifications.value = (res.data.notifications || [])
        .map(formatNotification);

      return true;

    } catch (error) {
      console.error('خطأ في جلب الإشعارات:', error);

      uiStore.showToast(
        error.response?.data?.message || 'تعذر تحميل الإشعارات',
        'error'
      );

      return false;
    }
  };

  // تحديد إشعار واحد كمقروء
  const markAsRead = async (notificationId) => {
    try {
      await apiClient.patch(
        `/notifications/${notificationId}/read`
      );

      const notification = notifications.value.find(
        item => String(item.id) === String(notificationId)
      );

      if (notification) {
        notification.isRead = true;
      }

      return true;

    } catch (error) {
      console.error('خطأ في قراءة الإشعار:', error);

      uiStore.showToast('تعذر تحديث الإشعار', 'error');

      return false;
    }
  };

  // تحديد جميع الإشعارات كمقروءة
  const markAllAsRead = async () => {
    try {
      await apiClient.patch('/notifications/read-all');

      notifications.value.forEach(notification => {
        notification.isRead = true;
      });

      return true;

    } catch (error) {
      console.error('خطأ في تحديث الإشعارات:', error);

      uiStore.showToast('تعذر تحديث الإشعارات', 'error');

      return false;
    }
  };

  // حذف إشعار
  const deleteNotification = async (notificationId) => {
    try {
      await apiClient.delete(`/notifications/${notificationId}`);

      notifications.value = notifications.value.filter(
        notification =>
          String(notification.id) !== String(notificationId)
      );

      return true;

    } catch (error) {
      console.error('خطأ في حذف الإشعار:', error);

      uiStore.showToast('تعذر حذف الإشعار', 'error');

      return false;
    }
  };

  return {
    requests,
    notifications,
    userNotifications,
    unreadNotifications,
    unreadCount,
    incomingRequests,
    outgoingRequests,
    pendingCount,
    fetchRequests,
    createRequest,
    updateStatus,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification
  };
});
