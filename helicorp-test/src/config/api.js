// Detect environment: if running on localhost, use Docker API endpoint; otherwise use production
const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:8080' // Points to Docker container on Windows via Docker Desktop bridge
  : import.meta.env.VITE_API_URL || 'https://heliglass.onrender.com';

console.log('API URL:', API_URL, '| Hostname:', window.location.hostname, '| Protocol:', window.location.protocol);

// Fallback: if VITE_API_URL env is set, use it
const finalURL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL : API_URL;
export default finalURL;
