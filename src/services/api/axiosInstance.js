import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_FIREBASE_DB_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: logging untuk pengembangan dan memastikan header selalu terpasang
api.interceptors.request.use(
  (config) => {
    if (import.meta.env.DEV) {
      console.log(`[API REQUEST] ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: penanganan error terpusat dengan pesan yang jelas
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (import.meta.env.DEV) {
      console.error('[API ERROR]', error);
    }

    let message;

    if (error.response) {
      const { status } = error.response;
      if (status === 401) {
        message = 'Sesi tidak valid atau tidak berizin.';
      } else if (status === 404) {
        message = 'Data tidak ditemukan.';
      } else if (status === 500) {
        message = 'Kesalahan server Firebase.';
      } else {
        message = `Gagal memuat data (${status}).`;
      }
    } else if (error.request) {
      message = 'Tidak dapat terhubung ke server Firebase. Periksa koneksi internet.';
    } else {
      message = error.message || 'Terjadi kesalahan tidak diketahui.';
    }

    return Promise.reject(new Error(message ?? 'Terjadi kesalahan pada layanan API.'));
  }
);

export default api;
