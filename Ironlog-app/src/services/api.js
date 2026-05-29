import axios from 'axios';
import { API_BASE_URL } from '../config/apiConfig';

const API = axios.create({
    baseURL: API_BASE_URL,
});

// Interceptors run before every request and after every response.
// They are useful while learning because they show what the app is sending.
API.interceptors.request.use((config) => {
    console.log(
        '[API Request]',
        config.method?.toUpperCase(),
        `${config.baseURL}${config.url}`
    );

    return config;
});

API.interceptors.response.use(
    (response) => {
        console.log(
            '[API Response]',
            response.status,
            response.config.url
        );

        return response;
    },
    (error) => {
        console.log(
            '[API Error]',
            error.response?.status || 'NO_RESPONSE',
            error.config?.url,
            error.response?.data || error.message
        );

        return Promise.reject(error);
    }
);

export const deleteGoal = async (id, token) => {
    console.log('[API] deleteGoal ->', id);
    try {
        const res = await API.delete(`/goals/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        console.log('[API] deleteGoal response ->', res.data);
        return res;
    } catch (err) {
        console.error('[API] deleteGoal error ->', err?.response?.data || err.message || err);
        throw err;
    }
};

export const deleteProgress = async (id, token) => {
    console.log('[API] deleteProgress ->', id);
    try {
        const res = await API.delete(`/progress/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        console.log('[API] deleteProgress response ->', res.data);
        return res;
    } catch (err) {
        console.error('[API] deleteProgress error ->', err?.response?.data || err.message || err);
        throw err;
    }
};

export default API;
