// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9032';
const APP_ORIGIN = import.meta.env.VITE_APP_ORIGIN || 'http://localhost:5173';

export const config = {
  // API endpoints
  apiBaseUrl: API_BASE_URL,
  apiUrl: `${API_BASE_URL}/api/v1/users`,
  
  // App settings
  appOrigin: APP_ORIGIN,
  
  // Environment check
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  
  // WebAuthn settings
  rpName: 'Secure Web Auth',
  rpID: import.meta.env.VITE_RP_ID || new URL(APP_ORIGIN).hostname,
};

export default config;
