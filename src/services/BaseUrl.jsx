const configuredUrl = import.meta.env.VITE_API_URL?.trim();
const baseUrl = (configuredUrl || 'https://final-exam-backend-1.onrender.com').replace(/\/+$/, '');

export default baseUrl;
