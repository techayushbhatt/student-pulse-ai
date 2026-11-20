import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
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
      // Clear expired credentials
      localStorage.removeItem('studentpulse_token');
      localStorage.removeItem('studentpulse_user');
      // If not already on auth pages, redirect
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth Service
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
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
};

// Technical Assessment Service
export const assessmentService = {
  getSkills: () => api.get('/assessments'),
  getQuestions: (skill) => api.get(`/assessments/${skill}`),
  submit: (data) => api.post('/assessments/submit', data),
  getHistory: () => api.get('/assessments/results'),
  getAttemptDetail: (attemptId) => api.get(`/assessments/results/${attemptId}`),
};

// Skill Analysis & ML Service
export const skillService = {
  getProfile: () => api.get('/skills/profile'),
  getGapAnalysis: () => api.get('/skills/gap-analysis'),
  getPredictiveInsights: () => api.get('/skills/predictive-insights'),
  analyzeResume: (resumeText) => api.post('/skills/analyze-resume', { resumeText }),
  getResumeAnalysis: () => api.get('/skills/resume-analysis'),
};

// Roadmap Service
export const roadmapService = {
  generate: () => api.post('/roadmaps/generate'),
  getActive: () => api.get('/roadmaps'),
  getById: (id) => api.get(`/roadmaps/${id}`),
  toggleTask: (taskId) => api.patch(`/roadmaps/tasks/${taskId}`),
};

// Chatbot AI Assistant Service
export const chatService = {
  sendMessage: (message, conversationId) => api.post('/chat/message', { message, conversationId }),
  getHistory: () => api.get('/chat/history'),
  clearHistory: () => api.delete('/chat/history'),
};

// Dashboard Service
export const dashboardService = {
  getOverview: () => api.get('/dashboard/overview'),
};

export default api;
