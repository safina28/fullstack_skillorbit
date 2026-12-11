import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1', headers: { 'Content-Type': 'application/json' } });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('skillorbit_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const apiErrorMessage = (error) => {
  if (!error.response) {
    return 'Cannot reach the SkillOrbit API. Start the backend on port 5000, then try again.';
  }

  return error.response.data?.message ?? 'The request could not be completed. Please try again.';
};
export default api;
