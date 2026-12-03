import axios from 'axios';

let API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000/api';

// Auto-append /api suffix if not present
if (API_BASE_URL && !API_BASE_URL.endsWith('/api') && !API_BASE_URL.endsWith('/api/')) {
  API_BASE_URL = API_BASE_URL.replace(/\/$/, '') + '/api';
}

export { API_BASE_URL };

let warmupPromise: Promise<boolean> | null = null;

/**
 * Sends a lightweight health ping to wake up cold-started backend instances (e.g. Render free tier).
 * Deduplicates concurrent warm-up calls.
 */
export function warmupBackend(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(true);
  if (warmupPromise) return warmupPromise;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 35000);

  warmupPromise = fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
    mode: 'cors',
    cache: 'no-store',
    signal: controller.signal,
  })
    .then((res) => res.ok)
    .catch(() => false)
    .finally(() => {
      clearTimeout(timer);
      // Allow re-pinging after 60 seconds
      setTimeout(() => {
        warmupPromise = null;
      }, 60000);
    });

  return warmupPromise;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Retry once on transient cold-start network/gateway errors (502/503/504 or timeout)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as any;
    const status = error.response?.status;
    const isTransient = !error.response || status === 502 || status === 503 || status === 504;

    if (config && isTransient && !config._retry) {
      config._retry = true;
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return api(config);
    }
    return Promise.reject(error);
  }
);

export default api;
