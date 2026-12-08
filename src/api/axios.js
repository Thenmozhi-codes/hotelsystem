import axios from 'axios';
import { handle } from '../mock/mock';
import { USE_MOCK } from '../mock/config';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

if (USE_MOCK) {
  api.defaults.adapter = async (config) => {
    let body = config.data;
    if (body instanceof FormData) body = Object.fromEntries([...body].filter(([k]) => k !== 'image'));
    else if (typeof body === 'string') body = JSON.parse(body);
    for (const key of ['price', 'dine_in_price', 'takeaway_price']) {
      if (body?.[key]) body[key] = Number(body[key]);
    }
    let data;
    try {
      data = handle(config.method, config.url, body, config.params);
    } catch (error) {
      if (error.message !== 'invalid-login') throw error;
      const message = 'Demo: use admin, server, kitchen, cashier (passcode 1111 to 4444)';
      throw Object.assign(error, { config, response: { status: 401, data: { message } } });
    }
    // clone so React Query notices changes
    return { data: { success: true, data: structuredClone(data) }, status: 200, statusText: 'OK', headers: {}, config };
  };
}

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If error is 401 and we haven't tried refreshing yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Don't intercept requests to login or refresh themselves
      if (['/auth/login', '/auth/passcode-login', '/auth/refresh'].some((path) => originalRequest.url.includes(path))) {
        return Promise.reject(error);
      }
      
      originalRequest._retry = true;
      
      try {
        // Call refresh endpoint (assuming cookie-based refresh token is sent automatically)
        const response = await axios.post(`${import.meta.env.VITE_API_URL || ''}/api/auth/refresh`);
        const { accessToken } = response.data.data;
        
        localStorage.setItem('accessToken', accessToken);
        
        // Update header for original request and retry
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh token failed/expired
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        window.location.href = '/common/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
