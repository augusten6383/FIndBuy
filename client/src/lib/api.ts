import axios from 'axios';

const api = axios.create({
    // Use relative path so requests go through Vite proxy (HTTPS -> HTTP)
    baseURL: '/api',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
