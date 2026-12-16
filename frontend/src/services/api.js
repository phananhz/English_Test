import axios from 'axios';
import { logout } from '../utils/auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token hết hạn hoặc sai: xóa phiên và về trang đăng nhập (JWT không có refresh token)
api.interceptors.response.use(null, (error) => {
  if (error.response?.status === 401 && error.config.headers.Authorization) {
    logout();
    window.location.assign('/login');
  }
  return Promise.reject(error);
});

export default api;
