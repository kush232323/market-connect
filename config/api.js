// config/api.js — LOCAL SERVER CONFIG
// import axios from 'axios';

// // ═══════════════════════════════════════════
// // 🌐 API BASE URL (REST endpoints — with /keshava)
// // ═══════════════════════════════════════════
// export const API_BASE_URL = 'http://192.168.0.109:3012/keshava';

// // ═══════════════════════════════════════════
// // 🔌 SOCKET BASE URL (root — WITHOUT /keshava)
// // ═══════════════════════════════════════════
// export const SOCKET_BASE_URL = 'http://192.168.0.109:3012';

// // ═══════════════════════════════════════════
// // 🖼️ IMAGE BASE URL — LOCAL SERVER PATH
// // ═══════════════════════════════════════════
// export const IMAGE_BASE_URL = 'http://192.168.0.109:3012/upload/app';

// // ═══════════════════════════════════════════
// // 🖼️ IMAGE URL BUILDER
// // ═══════════════════════════════════════════
// export const buildImageUrl = (photo) => {
//   if (!photo) return null;

//   const p = String(photo).trim();
//   if (!p) return null;

//   const filename = p.split('?')[0].split('#')[0].split('/').pop();
//   if (!filename) return null;

//   return `${IMAGE_BASE_URL}/${filename}`;
// };

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   timeout: 15000,
//   headers: { 'Content-Type': 'application/json' },
// });

// const SILENT_STATUS_CODES = [429, 403, 400, 404];

// api.interceptors.request.use(
//   (config) => {
//     if (__DEV__) {
//       console.log('📤 API Request:', config.method?.toUpperCase(), config.url);
//     }
//     return config;
//   },
//   (error) => {
//     if (__DEV__) console.error('❌ Request Error:', error.message);
//     return Promise.reject(error);
//   }
// );

// api.interceptors.response.use(
//   (response) => {
//     if (__DEV__) {
//       console.log('📥 API Response:', response.status, response.config.url);
//     }
//     return response;
//   },
//   (error) => {
//     const status = error.response?.status;
//     const url = error.config?.url;

//     if (SILENT_STATUS_CODES.includes(status)) {
//       if (__DEV__) {
//         console.log(
//           `⚠️ Expected error [${status}] ${url}:`,
//           error.response?.data?.error || 'Silent'
//         );
//       }
//     } else {
//       if (__DEV__) {
//         console.error(
//           `❌ API Error: ${status} ${url}`,
//           error.response?.data?.error || error.message
//         );
//       }
//     }

//     return Promise.reject(error);
//   }
// );

// export default api;

// config/api.js — LIVE SERVER CONFIG
import axios from 'axios';

export const API_BASE_URL = 'https://keshavastocktrading.com/keshava';
export const SOCKET_BASE_URL = 'https://keshavastocktrading.com';

// ═══════════════════════════════════════════
// 🖼️ IMAGE BASE URL — CONFIRMED CORRECT PATH
// ═══════════════════════════════════════════
export const IMAGE_BASE_URL =
  'https://keshavastocktrading.com/app/uploads';

// ═══════════════════════════════════════════
// 🖼️ IMAGE URL BUILDER
// ═══════════════════════════════════════════
export const buildImageUrl = (photo) => {
  if (!photo) return null;

  const p = String(photo).trim();
  if (!p) return null;

  const filename = p.split('?')[0].split('#')[0].split('/').pop();
  if (!filename) return null;

  return `${IMAGE_BASE_URL}/${filename}`;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

const SILENT_STATUS_CODES = [429, 403, 400, 404];

api.interceptors.request.use(
  (config) => {
    if (__DEV__) {
      console.log('📤 API Request:', config.method?.toUpperCase(), config.url);
    }
    return config;
  },
  (error) => {
    if (__DEV__) console.error('❌ Request Error:', error.message);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      console.log('📥 API Response:', response.status, response.config.url);
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url;

    if (SILENT_STATUS_CODES.includes(status)) {
      if (__DEV__) {
        console.log(
          `⚠️ Expected error [${status}] ${url}:`,
          error.response?.data?.error || 'Silent'
        );
      }
    } else {
      if (__DEV__) {
        console.error(
          `❌ API Error: ${status} ${url}`,
          error.response?.data?.error || error.message
        );
      }
    }

    return Promise.reject(error);
  }
);

export default api;