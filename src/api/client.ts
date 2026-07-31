import axios from 'axios';
import { useAppStore } from '../store/appStore';

const getApiKey = (type: string): string => {
  switch (type) {
    case 'FENC':
      return import.meta.env.VITE_API_KEY_FENC || '';
    case 'POLYTEX':
      return import.meta.env.VITE_API_KEY_POLYTEX || '';
    default:
      return import.meta.env.VITE_API_KEY_FENC || '';
  }
};

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,
});

apiClient.interceptors.request.use((config) => {
  const selectedApiKey = useAppStore.getState().selectedApiKey;
  const apiKey = getApiKey(selectedApiKey);
  
  config.params = {
    ...config.params,
    apikey: apiKey,
  };
  
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default apiClient;