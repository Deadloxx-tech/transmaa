import axios from 'axios';

// NOTE: JWT is stored in localStorage for this internship demo. This is standard
// practice for SPA-only apps behind the same origin. A production hardening pass
// would migrate to httpOnly cookies with CSRF tokens (requires backend Set-Cookie +
// credentials:'include' + CSRF middleware).
export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

const api = axios.create({ baseURL: API });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('trm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
