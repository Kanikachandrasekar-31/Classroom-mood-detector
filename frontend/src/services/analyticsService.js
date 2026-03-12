import api from './api';

export const getSessionAnalytics = async (sessionId) => {
  const response = await api.get(`/api/analytics/session/${sessionId}`);
  return response.data;
};
