import axios from 'axios';

// Configura dinamicamente a URL base
// No navegador (localhost), conecta localmente. Em dispositivos móveis (Capacitor), usa o IP do .env
const getBaseURL = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined' && window.location) {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:3000/api';
    }
  }
  return envUrl || 'http://localhost:3000/api';
};

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 10000,
});

export default api;
