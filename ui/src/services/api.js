import axios from 'axios';
import io from 'socket.io-client';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// WebSocket connection
let socket = null;

export const connectSocket = () => {
  if (!socket) {
    socket = io(API_BASE_URL);
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// API endpoints
export const apiService = {
  // Health check
  healthCheck: () => api.get('/health'),

  // Scan management
  startScan: (config) => api.post('/scan', config),
  getScanStatus: (scanId) => api.get(`/scan/${scanId}`),
  stopScan: (scanId) => api.delete(`/scan/${scanId}`),
  listScans: () => api.get('/scans'),
  getScanResults: (scanId) => api.get(`/results/${scanId}`),

  // Hunter information
  listHunters: () => api.get('/hunters'),
};

// Socket event handlers
export const socketService = {
  onScanStatus: (callback) => {
    const s = connectSocket();
    s.on('scan_status', callback);
    return () => s.off('scan_status', callback);
  },

  onConnect: (callback) => {
    const s = connectSocket();
    s.on('connected', callback);
    return () => s.off('connected', callback);
  },

  onDisconnect: (callback) => {
    const s = connectSocket();
    s.on('disconnect', callback);
    return () => s.off('disconnect', callback);
  },
};

// Request interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.error || error.response.statusText;
      throw new Error(message);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Network error - please check your connection');
    } else {
      // Something else happened
      throw new Error(error.message);
    }
  }
);

export default api;