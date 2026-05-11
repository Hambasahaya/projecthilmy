import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://projectsewapanggung-production.up.railway.app/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

const cleanParams = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),
  logout: () =>
    apiClient.post('/auth/logout'),
  getCurrentUser: () =>
    apiClient.get('/auth/me')
};

export const dashboardAPI = {
  getStats: () =>
    apiClient.get('/dashboard/stats'),
  getChart: (startDate, endDate) =>
    apiClient.get('/dashboard/chart', { params: cleanParams({ startDate, endDate }) }),
  getRecentOrders: (limit = 5) =>
    apiClient.get('/dashboard/recent-orders', { params: { limit } })
};

export const productsAPI = {
  list: (page = 1, limit = 10, search = '', sort = 'id') =>
    apiClient.get('/products', { params: cleanParams({ page, limit, search, sort }) }),
  getById: (id) =>
    apiClient.get(`/products/${id}`),
  create: (data) =>
    apiClient.post('/products', data),
  update: (id, data) =>
    apiClient.put(`/products/${id}`, data),
  delete: (id) =>
    apiClient.delete(`/products/${id}`),
  bulkUpdateStock: (data) =>
    apiClient.post('/products/bulk-update-stock', data)
};

export const ordersAPI = {
  list: (page = 1, limit = 10, status = '', date = '') =>
    apiClient.get('/orders', { params: cleanParams({ page, limit, status, date }) }),
  getById: (id) =>
    apiClient.get(`/orders/${id}`),
  create: (data) =>
    apiClient.post('/orders', data),
  update: (id, data) =>
    apiClient.put(`/orders/${id}`, data),
  delete: (id) =>
    apiClient.delete(`/orders/${id}`),
  exportPdf: (orderId) =>
    apiClient.get('/orders/export/pdf', {
      params: { orderId },
      responseType: 'blob'
    }),
  validateStock: (items) =>
    apiClient.post('/orders/validate-stock', items)
};

export const usersAPI = {
  list: (page = 1, limit = 10, role = '', search = '') =>
    apiClient.get('/users', { params: cleanParams({ page, limit, role, search }) }),
  getById: (id) =>
    apiClient.get(`/users/${id}`),
  create: (data) =>
    apiClient.post('/users', data),
  update: (id, data) =>
    apiClient.put(`/users/${id}`, data),
  delete: (id) =>
    apiClient.delete(`/users/${id}`),
  checkEmail: (email, excludeId) =>
    apiClient.post('/users/check-email', cleanParams({ email, excludeId })),
  changePassword: (oldPassword, newPassword) =>
    apiClient.put('/users/change-password', { oldPassword, newPassword })
};

export const salarySlipsAPI = {
  list: (page = 1, limit = 10, search = '', status = '', period = '') =>
    apiClient.get('/salary-slips', { params: cleanParams({ page, limit, search, status, period }) }),
  getById: (id) =>
    apiClient.get(`/salary-slips/${id}`),
  create: (data) =>
    apiClient.post('/salary-slips', data),
  update: (id, data) =>
    apiClient.put(`/salary-slips/${id}`, data),
  delete: (id) =>
    apiClient.delete(`/salary-slips/${id}`),
  exportPdf: (id) =>
    apiClient.get('/salary-slips/export/pdf', {
      params: { id },
      responseType: 'blob'
    })
};

export default apiClient;
