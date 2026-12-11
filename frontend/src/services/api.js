import axios from 'axios';

const localApiUrl = 'http://localhost:5000/api/v1';
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

// Vite embeds VITE_* values when it builds the site.  Do not send a deployed
// browser back to its own localhost when that build-time value is missing.
export const apiBaseUrl = configuredApiUrl || (import.meta.env.DEV ? localApiUrl : null);

const api = axios.create({
  baseURL: apiBaseUrl ?? undefined,
  headers: { 'Content-Type': 'application/json' }
});
api.interceptors.request.use((config) => {
  if (!apiBaseUrl) {
    const error = new Error('VITE_API_URL is not configured for this deployment.');
    error.code = 'API_URL_NOT_CONFIGURED';
    return Promise.reject(error);
  }

  const token = localStorage.getItem('skillorbit_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const apiErrorMessage = (error) => {
  if (error.code === 'API_URL_NOT_CONFIGURED') {
    return 'This deployment is not connected to the SkillOrbit API. Configure VITE_API_URL in Vercel, then redeploy.';
  }

  if (!error.response) {
    return 'Cannot reach the SkillOrbit API. Please try again shortly.';
  }

  return error.response.data?.message ?? 'The request could not be completed. Please try again.';
};
export default api;
