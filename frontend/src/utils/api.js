const API_BASE = '/api';

export const getAuthToken = () => localStorage.getItem('pfms_token');
export const setAuthToken = (token) => localStorage.setItem('pfms_token', token);
export const removeAuthToken = () => localStorage.removeItem('pfms_token');

export const getCurrentUserLocal = () => {
  const user = localStorage.getItem('pfms_user');
  return user ? JSON.parse(user) : null;
};
export const setCurrentUserLocal = (user) => localStorage.setItem('pfms_user', JSON.stringify(user));
export const removeCurrentUserLocal = () => localStorage.removeItem('pfms_user');

export async function apiRequest(endpoint, method = 'GET', body = null, isFormData = false) {
  const token = getAuthToken();
  const headers = {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (body && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const config = {
    method,
    headers,
  };

  if (body) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config);
    
    // Handle unauthenticated state automatically
    if (response.status === 401 && !endpoint.includes('/login')) {
      removeAuthToken();
      removeCurrentUserLocal();
      window.location.href = '/login';
      throw new Error('Session expired. Please log in again.');
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'An error occurred during request processing.');
    }
    return data;
  } catch (error) {
    console.error(`[API Error] ${method} ${endpoint}:`, error.message);
    throw error;
  }
}
