import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject JWT token into requests
API.interceptors.request.use(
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

// Clean up utility to format API errors consistently
API.formatError = (error) => {
  return (
    error.response && error.response.data && error.response.data.message
      ? error.response.data.message
      : error.message || 'Something went wrong'
  );
};

export default API;
