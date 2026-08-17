import api from './api';

export const authService = {
  login: async (credentials) => {
    return await api.post('/auth/login', credentials);
  },

  register: async (userData) => {
    return await api.post('/auth/register', userData);
  },

  getMe: async () => {
    return await api.get('/auth/me');
  },

  updateProfile: async (data) => {
    return await api.put('/auth/profile', data);
  },

  searchUsers: async (query) => {
    return await api.get(`/auth/users?search=${encodeURIComponent(query || '')}`);
  },
};
