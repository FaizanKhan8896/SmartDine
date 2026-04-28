// Centralized API configuration
// In development: uses localhost:5000
// In production: uses the VITE_API_URL environment variable (your Render backend URL)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const API = `${API_URL}/api`;

export { API_URL, API };
export default API;
