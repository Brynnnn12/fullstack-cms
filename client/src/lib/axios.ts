import axios, {
  type AxiosInstance,
  type AxiosResponse,
  AxiosError,
} from "axios";

// Buat instance axios dengan konfigurasi dasar
const api: AxiosInstance = axios.create({
  baseURL: "http://localhost:5000/api/v1", // Ganti dengan base URL backend Anda
  timeout: 10000, // Timeout 10 detik
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor untuk request (misal, tambah token auth)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token"); // Ambil token dari localStorage
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Interceptor untuk response (handle error global)
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Handle unauthorized, misal redirect ke login
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Export instance untuk digunakan di komponen
export default api;
