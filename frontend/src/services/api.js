import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach the legacy JWT or the current Clerk session token to requests.
api.interceptors.request.use(async (config) => {
  const user = localStorage.getItem('tradesense_user');
  let attachedToken = false;
  if (user) {
    try {
      const parsed = JSON.parse(user);
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
        attachedToken = true;
      }
    } catch (e) {
      console.error('Failed to parse user session', e);
    }
  }

  if (!attachedToken && window.Clerk?.session) {
    const clerkToken = await window.Clerk.session.getToken();
    if (clerkToken) config.headers.Authorization = `Bearer ${clerkToken}`;
  }

  return config;
});

// Market endpoints
export const fetchMarketConfig = () => api.get('/market/config');
export const fetchAllTickers = () => api.get('/market/tickers');
export const fetchTicker = (symbol) => api.get(`/market/${symbol}`);
export const fetchCandles = (symbol, interval = '15m', limit = 100) =>
  api.get(`/market/${symbol}/candles?interval=${interval}&limit=${limit}`);

// Signals endpoints
export const fetchSignal = (symbol, timeframe = '15m') =>
  api.get(`/signals/${symbol}?timeframe=${timeframe}`);
export const fetchSignalHistory = (symbol = 'ALL') =>
  api.get(`/signals/history/${symbol}`);
export const saveSignalSnapshot = (data) => api.post('/signals/save', data);

// Watchlist endpoints
export const fetchWatchlist = () => api.get('/watchlist');
export const addToWatchlistApi = (symbol) => api.post('/watchlist', { symbol });
export const removeFromWatchlistApi = (id) => api.delete(`/watchlist/${id}`);

// Alerts endpoints
export const fetchAlerts = () => api.get('/alerts');
export const createAlertApi = (data) => api.post('/alerts', data);
export const updateAlertApi = (id, data) => api.put(`/alerts/${id}`, data);
export const deleteAlertApi = (id) => api.delete(`/alerts/${id}`);
export const fetchNotifications = () => api.get('/alerts/notifications');

// Settings endpoints
export const fetchSettings = () => api.get('/settings');
export const updateSettingsApi = (data) => api.put('/settings', data);

// Auth endpoints
export const loginApi = (email, password) => api.post('/auth/login', { email, password });
export const registerApi = (name, email, password) => api.post('/auth/register', { name, email, password });
export const getMeApi = () => api.get('/auth/me');
export const chatWithAiApi = (message, context) => api.post('/ai/chat', { message, context });

export default api;
