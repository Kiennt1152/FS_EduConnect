import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('auth');
  if (stored) {
    const { token } = JSON.parse(stored);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const message = err.response?.data?.message || '';
    const staleAuth =
      status === 401 ||
      (status === 500 && message.includes('Không tìm thấy user'));
    if (staleAuth && localStorage.getItem('auth')) {
      localStorage.removeItem('auth');
      if (status === 401) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;
