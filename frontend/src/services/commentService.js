import api from './api';

export const commentService = {
  addComment: async (taskId, text) => {
    return await api.post('/comments', { taskId, text });
  },

  getTaskComments: async (taskId) => {
    return await api.get(`/comments/task/${taskId}`);
  },

  updateComment: async (id, text) => {
    return await api.put(`/comments/${id}`, { text });
  },

  deleteComment: async (id) => {
    return await api.delete(`/comments/${id}`);
  },
};
