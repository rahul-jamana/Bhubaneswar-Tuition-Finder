const BASE_URL = 'http://localhost:5000/api';

const getHeaders = (isMultipart = false) => {
  const token = localStorage.getItem('token');
  const headers = {};
  
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

export const api = {
  get: async (endpoint) => {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: getHeaders()
      });
      return await response.json();
    } catch (error) {
      console.error(`API GET error on ${endpoint}:`, error);
      return { success: false, message: 'Network error or server unreachable' };
    }
  },

  post: async (endpoint, data, isMultipart = false) => {
    try {
      const options = {
        method: 'POST',
        headers: getHeaders(isMultipart),
        body: isMultipart ? data : JSON.stringify(data)
      };

      const response = await fetch(`${BASE_URL}${endpoint}`, options);
      return await response.json();
    } catch (error) {
      console.error(`API POST error on ${endpoint}:`, error);
      return { success: false, message: 'Network error or server unreachable' };
    }
  },

  put: async (endpoint, data, isMultipart = false) => {
    try {
      const options = {
        method: 'PUT',
        headers: getHeaders(isMultipart),
        body: isMultipart ? data : JSON.stringify(data)
      };

      const response = await fetch(`${BASE_URL}${endpoint}`, options);
      return await response.json();
    } catch (error) {
      console.error(`API PUT error on ${endpoint}:`, error);
      return { success: false, message: 'Network error or server unreachable' };
    }
  },

  delete: async (endpoint) => {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      return await response.json();
    } catch (error) {
      console.error(`API DELETE error on ${endpoint}:`, error);
      return { success: false, message: 'Network error or server unreachable' };
    }
  }
};
