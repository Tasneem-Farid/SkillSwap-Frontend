
import axios from 'axios';

import {
  initialSkills,
  initialRequests,
  initialReports,
  initialUsers
} from './mockData';

// ==========================================
// إعداد الاتصال مع Laravel Backend
// ==========================================

const apiClient = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    Accept: 'application/json'
  },
  timeout: 10000
});

// إرسال Token تلقائياً مع كل طلب
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================================
// تحميل البيانات من Local Storage
// ==========================================

let localSkills = JSON.parse(
  localStorage.getItem('skills') || 'null'
);

let localRequests = JSON.parse(
  localStorage.getItem('requests') || 'null'
);

let localReports = JSON.parse(
  localStorage.getItem('reports') || 'null'
);

let localUsers = JSON.parse(
  localStorage.getItem('users') || 'null'
);

// ==========================================
// البيانات التجريبية
// ==========================================

if (!localSkills || localSkills.length === 0) {
  localSkills = [...initialSkills];
}

if (!localRequests) {
  localRequests = [...initialRequests];
}

if (!localReports) {
  localReports = [...initialReports];
}

if (!localUsers || localUsers.length === 0) {
  localUsers = [...initialUsers];
}

// ==========================================
// حفظ البيانات محلياً
// ==========================================

const syncStorage = () => {
  localStorage.setItem('skills', JSON.stringify(localSkills));
  localStorage.setItem('requests', JSON.stringify(localRequests));
  localStorage.setItem('reports', JSON.stringify(localReports));
  localStorage.setItem('users', JSON.stringify(localUsers));
};

// ==========================================
// واجهة API تجريبية مؤقتة
// ==========================================

export const mockApi = {

  // المستخدمون
  getUsers: async () => ({
    data: [...localUsers]
  }),

  getUserById: async (id) => ({
    data: localUsers.find(
      user => Number(user.id) === Number(id)
    ) || null
  }),

  // تحديث بيانات المستخدم
  updateUser: async (id, updatedData) => {
    const userIndex = localUsers.findIndex(
      user => Number(user.id) === Number(id)
    );

    if (userIndex === -1) {
      localUsers.push({
        id,
        ...updatedData
      });
    } else {
      localUsers[userIndex] = {
        ...localUsers[userIndex],
        ...updatedData
      };
    }

    syncStorage();

    return {
      data: localUsers.find(
        user => Number(user.id) === Number(id)
      )
    };
  },

  // ==========================================
  // المهارات
  // ==========================================

  getSkills: async () => ({
    data: [...localSkills]
  }),

  addSkill: async (skill) => {
    const newSkill = {
      ...skill,
      id: Date.now(),
      rating: 5.0
    };

    localSkills.unshift(newSkill);
    syncStorage();

    return {
      data: newSkill
    };
  },

  deleteSkill: async (id) => {
    const skillExists = localSkills.some(
      skill => String(skill.id) === String(id)
    );

    if (!skillExists) {
      throw new Error('المهارة غير موجودة');
    }

    localSkills = localSkills.filter(
      skill => String(skill.id) !== String(id)
    );

    syncStorage();

    return {
      data: {
        success: true
      }
    };
  },

  // ==========================================
  // طلبات التبادل
  // ==========================================

  getRequests: async () => ({
    data: [...localRequests]
  }),

  createRequest: async (reqData) => {
    const newReq = {
      ...reqData,
      id: Date.now(),
      status: 'pending',
      date: new Date().toLocaleDateString('ar-EG')
    };

    localRequests.unshift(newReq);
    syncStorage();

    return {
      data: newReq
    };
  },

  updateRequestStatus: async (id, status) => {
    const req = localRequests.find(
      r => String(r.id) === String(id)
    );

    if (req) {
      req.status = status;
    }

    syncStorage();

    return {
      data: req
    };
  },

  // ==========================================
  // البلاغات
  // ==========================================

  getReports: async () => ({
    data: [...localReports]
  }),

  addReport: async (report) => {
    const newRep = {
      ...report,
      id: Date.now()
    };

    localReports.push(newRep);
    syncStorage();

    return {
      data: newRep
    };
  },

  dismissReport: async (id) => {
    localReports = localReports.filter(
      r => String(r.id) !== String(id)
    );

    syncStorage();

    return {
      data: {
        success: true
      }
    };
  }
};

// ==========================================
// تصدير Axios
// ==========================================

export default apiClient;
