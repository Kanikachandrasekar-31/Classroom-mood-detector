import api from './api';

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
