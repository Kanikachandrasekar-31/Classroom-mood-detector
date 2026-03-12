import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const loginUser = async (payload) => {
  const response = await api.post('/api/auth/login', payload);
  return response.data;
};

export const registerUser = async (payload) => {
  const response = await api.post('/api/auth/register', payload);
  return response.data;
};

export const createSession = async (sessionName) => {
  const response = await api.post('/api/session/create', { sessionName });
  return response.data;
};

export const startSession = async (sessionId) => {
  const response = await api.post('/api/session/start', { sessionId });
  return response.data;
};

export const endSession = async (sessionId) => {
  const response = await api.post('/api/session/end', { sessionId });
  return response.data;
};

export const submitEmotion = async ({ sessionId, studentId, emotion }) => {
  const payload = { sessionId, emotion };
  if (studentId) payload.studentId = studentId;
  const response = await api.post('/api/emotion/submit', payload);
  return response.data;
};

export const getSessionAnalytics = async (sessionId) => {
  const response = await api.get(`/api/analytics/session/${sessionId}`);
  return response.data;
};

export default api;
