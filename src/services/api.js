import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: (process.env.NEXT_PUBLIC_API_URL || '').replace(/([^:]\/)\/+/g, "$1"),
  withCredentials: true, // Send cookies with requests
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': process.env.NEXT_PUBLIC_API_KEY || '',
  },
});

// Request Interceptor: Attach JWT if stored in localStorage/Cookie (though we use HttpOnly cookies mainly)
// We might need to attach the API Key for public requests if we ever use them from admin panel? 
// For Admin Panel, we rely on the HttpOnly cookie 'token' set by the backend on login.
// But some customized setups might put token in header.
// Based on our backend, we check Authorization header AND cookie.
// Since backend sets HttpOnly cookie, we don't need to manually read and attach it. The browser handles it.

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If 401 Unauthorized, maybe redirect to login?
      // But avoid infinite loops
      // window.location.href = '/login'; 
      // Handled better in Context
    }
    return Promise.reject(error);
  }
);

export default api;
