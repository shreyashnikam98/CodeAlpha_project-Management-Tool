import api from './api';

export const taskService = {
  createTask: async (data) => {
    return await api.post('/tasks', data);
  },

  getTasksByProject: async (projectId, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return await api.get(`/tasks/project/${projectId}${query ? `?${query}` : ''}`);
  },

  getMyTasks: async () => {
    return await api.get('/tasks/my-tasks');
  },

  getTaskById: async (id) => {
    return await api.get(`/tasks/${id}`);
  },

  updateTask: async (id, data) => {
    return await api.put(`/tasks/${id}`, data);
  },

  deleteTask: async (id) => {
    return await api.delete(`/tasks/${id}`);
  },

  updateTaskStatus: async (id, status, order) => {
    return await api.put(`/tasks/${id}/status`, { status, order });
  },

  assignTask: async (id, assignedTo) => {
    return await api.put(`/tasks/${id}/assign`, { assignedTo });
  },
};
