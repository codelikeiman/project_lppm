import api from './axios'

export const periodeApi = {
  getAll: (params = {}) => api.get('/periode', { params }),
  getById: (id) => api.get(`/periode/${id}`),
  create: (data) => api.post('/periode', data),
  update: (id, data) => api.patch(`/periode/${id}`, data),
  delete: (id) => api.delete(`/periode/${id}`),
}
