import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('studentpulse_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth errors gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const url = error.config?.url || '';
      const skipRedirect =
        url.includes('/auth/change-password') ||
        url.includes('/auth/login') ||
        url.includes('/auth/verify-otp') ||
        url.includes('/auth/reset-password');
      if (!skipRedirect) {
        localStorage.removeItem('studentpulse_token');
        localStorage.removeItem('studentpulse_user');
        if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth Service
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verifyOtp: (data) => api.post('/auth/verify-otp', data),
  resendOtp: (data) => api.post('/auth/resend-otp', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// Student Profile Service
export const studentService = {
  getProfile: () => api.get('/students/profile'),
  updateProfile: (data) => api.put('/students/profile', data),
};

// Career Goals Service
export const careerService = {
  getAll: () => api.get('/careers'),
  getById: (id) => api.get(`/careers/${id}`),
  selectCareer: (careerId) => api.post('/careers/select', { careerId }),
  createCustom: (data) => api.post('/careers/custom', data),
};

// Technical Assessment Service
export const assessmentService = {
  getSkills: () => api.get('/assessments'),
  getQuestions: (skill, difficulty = '') =>
    api.get(`/assessments/${skill}${difficulty ? `?difficulty=${encodeURIComponent(difficulty)}` : ''}`),
  getMixedRoleQuiz: () => api.get('/assessments/mixed/role-quiz'),
  submit: (data) => api.post('/assessments/submit', data),
  getHistory: () => api.get('/assessments/results'),
  getAttemptDetail: (attemptId) => api.get(`/assessments/results/${attemptId}`),
};

// Skill Analysis, Resume & ML Service
export const skillService = {
  getProfile: () => api.get('/skills/profile'),
  getGapAnalysis: () => api.get('/skills/gap-analysis'),
  getPredictiveInsights: () => api.get('/skills/predictive-insights'),
  applyGoalAndAnalyze: (careerId) => api.post('/skills/apply-goal-and-analyze', { careerId }),
  recommendFromResume: (payload) => {
    if (payload instanceof FormData) {
      return api.post('/skills/recommend-from-resume', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.post('/skills/recommend-from-resume', payload);
  },
  analyzeResume: (payload) => {
    if (payload instanceof FormData) {
      return api.post('/skills/analyze-resume', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.post('/skills/analyze-resume', typeof payload === 'string' ? { resumeText: payload } : payload);
  },
  getResumeAnalysis: () => api.get('/skills/resume-analysis'),
};

// Courses & Roadmap Service
export const roadmapService = {
  generate: () => api.post('/roadmaps/generate'),
  getActive: () => api.get('/roadmaps'),
  getById: (id) => api.get(`/roadmaps/${id}`),
  toggleTask: (taskId) => api.patch(`/roadmaps/tasks/${taskId}`),
  getResourcesCatalog: (includeExtended = false) =>
    api.get(`/roadmaps/resources${includeExtended ? '?includeExtended=true' : ''}`),
  searchStudyResources: (query, deep = true) =>
    api.get(`/roadmaps/resources/search?q=${encodeURIComponent(query)}${deep ? '&deep=true' : ''}`),
};

// Chatbot AI Career Mentor Service
export const chatService = {
  sendMessage: (message, conversationId) => api.post('/chat/message', { message, conversationId }),
  getHistory: () => api.get('/chat/history'),
  clearHistory: () => api.delete('/chat/history'),
};

// AI Mock Interview Service
export const interviewService = {
  start: (data) => api.post('/interviews/start', data),
  submit: (id, answers) => api.post(`/interviews/${id}/submit`, { answers }),
  getHistory: () => api.get('/interviews/history'),
  getDetail: (id) => api.get(`/interviews/${id}`),
};

// Job Updates & Placement Feed Service
export const jobService = {
  getFeed: (params = {}) => api.get('/jobs', { params }),
  toggleBookmark: (id) => api.post(`/jobs/${id}/bookmark`),
  markApplied: (id, payload = {}) => api.post(`/jobs/${id}/apply`, payload),
};

// Admin / Placement Cell Service
export const adminService = {
  getOverview: () => api.get('/admin/overview'),
  getStudents: () => api.get('/admin/students'),
  getQuestions: (skill = '') => api.get(`/admin/questions${skill ? `?skill=${encodeURIComponent(skill)}` : ''}`),
  createQuestion: (data) => api.post('/admin/questions', data),
  deleteQuestion: (id) => api.delete(`/admin/questions/${id}`),
  createJob: (data) => api.post('/admin/jobs', data),
  deleteJob: (id) => api.delete(`/admin/jobs/${id}`),
};

// Dashboard Service
export const dashboardService = {
  getOverview: () => api.get('/dashboard/overview'),
};

export default api;
