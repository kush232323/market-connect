// config/api.js
import axios from 'axios';

// ═══════════════════════════════════════════
// 🌐 API BASE URL
// ═══════════════════════════════════════════
// Local testing: http://192.168.0.109:3012
// Production: https://yourdomain.com/api
export const API_BASE_URL = 'http://192.168.0.108:3012';

// ═══════════════════════════════════════════
// 🚀 AXIOS INSTANCE
// ═══════════════════════════════════════════
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Request Interceptor (Session ID add करने के लिए)
api.interceptors.request.use(
  (config) => {
    // अगर sessionId है, तो header में add करें
    // (यह AuthContext से set होगा)
    console.log('📤 API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// ✅ Response Interceptor
api.interceptors.response.use(
  (response) => {
    console.log('📥 API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error.response?.status, error.config?.url);
    return Promise.reject(error);
  }
);

export default api;