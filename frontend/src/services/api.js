import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log(`📤 ${config.method.toUpperCase()} request to:`, config.url);
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log(`📥 Response from ${response.config.url}:`, response.status, response.data);
    return response;
  },
  (error) => {
    console.error('❌ Response error details:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url,
      method: error.config?.method
    });
    return Promise.reject(error);
  }
);

// User APIs
export const userApi = {
  registerUser: (userData) => api.post('/users/register', userData),
  getAllUsers: () => api.get('/users'),
  getUserById: (id) => api.get(`/users/${id}`),
};

// Platform APIs
export const platformApi = {
  getAllPlatforms: () => api.get('/platforms'),
  getPlatformById: (id) => api.get(`/platforms/${id}`),
  getPlatformByName: (name) => api.get(`/platforms/name/${name}`),
};

// Product APIs
export const productApi = {
  getAllProducts: () => api.get('/products'),
  getProductById: (id) => api.get(`/products/${id}`),
  getProductsByPlatform: (platformId) => api.get(`/products/platform/${platformId}`),
};

// Review APIs
export const reviewApi = {
  addReview: (reviewData) => api.post('/reviews', reviewData),
  getReviewsByPlatform: (platformId) => api.get(`/reviews/platform/${platformId}`),
  getReviewsByProduct: (productId) => api.get(`/reviews/product/${productId}`),
  getPublicReviews: () => api.get('/reviews/public'),
  getAggregatedRating: (platformId) => api.get(`/reviews/aggregate/platform/${platformId}`),
};

export default api;