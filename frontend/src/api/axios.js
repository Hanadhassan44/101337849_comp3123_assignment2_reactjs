
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000
});

// Automatically attach JWT to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid sessions
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    if (
      status === 401 &&
      !url.includes('/user/login') &&
      !url.includes('/user/signup')
    ) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      window.location.replace('/login');
    }

    return Promise.reject(error);
  }
);

export default api;
