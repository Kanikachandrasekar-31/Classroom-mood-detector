import api from './api';

export const registerUser = async (payload) => {
  const response = await api.post('/api/auth/register', payload);
  return response.data;
};

export const loginUser = async (payload) => {
  const response = await api.post('/api/auth/login', payload);
  return response.data;
};
