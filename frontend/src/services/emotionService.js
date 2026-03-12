import api from './api';

export const submitEmotion = async ({ sessionId, emotion, studentId }) => {
  const payload = { sessionId, emotion };
  if (studentId) payload.studentId = studentId;

  const response = await api.post('/api/emotion/submit', payload);
  return response.data;
};
