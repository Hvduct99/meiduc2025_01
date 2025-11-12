import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const handleApiError = (error) => {
  const message = error.response?.data?.message || error.response?.data?.error || error.message || 'An error occurred';
  throw new Error(message);
};

export const authAPI = {
  login: async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      return { data };
    } catch (error) { handleApiError(error); }
  },
  register: async (name, email, password) => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      return { data };
    } catch (error) { handleApiError(error); }
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  isAuthenticated: () => !!localStorage.getItem('token'),
};

export const usersAPI = {
  getUsers: async (params = {}) => {
    try {
      const { data } = await api.get('/users', { params });
      return { data: data.data || data };
    } catch (error) { handleApiError(error); }
  },
  getUserDetails: async (userId) => {
    try {
      const { data } = await api.get(`/users/${userId}`);
      return { data: data.data || data };
    } catch (error) { handleApiError(error); }
  },
  updateUser: async (userId, updates) => {
    try {
      const { data } = await api.put(`/users/${userId}`, updates);
      return { data };
    } catch (error) { handleApiError(error); }
  },
  deleteUser: async (userId) => {
    try {
      const { data } = await api.delete(`/users/${userId}`);
      return { data };
    } catch (error) { handleApiError(error); }
  },
};

export const ordersAPI = {
  createOrder: async (orderData) => {
    try {
      const { data } = await api.post('/orders', orderData);
      return { data: data.data || data };
    } catch (error) { handleApiError(error); }
  },
  getMyOrders: async () => {
    try {
      const { data } = await api.get('/orders/my-orders');
      return { data: data.data || data };
    } catch (error) { handleApiError(error); }
  },
  getOrderDetails: async (orderId) => {
    try {
      const { data } = await api.get(`/orders/${orderId}`);
      return { data: data.data || data };
    } catch (error) { handleApiError(error); }
  },
  getOrders: async (params = {}) => {
    try {
      const { data } = await api.get('/orders', { params });
      return { data: data.data || data };
    } catch (error) { handleApiError(error); }
  },
  updateOrderStatus: async (orderId, status) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status });
      return { data };
    } catch (error) { handleApiError(error); }
  },
};

export const productsAPI = {
  getProducts: async (params = {}) => {
    try {
      const { data } = await api.get('/products', { params });
      return { data: data.data || data };
    } catch (error) { handleApiError(error); }
  },
  getProductBySlug: async (slug) => {
    try {
      const { data } = await api.get(`/products/${slug}`);
      return { data: data.data || data };
    } catch (error) { handleApiError(error); }
  },
};

// Mock APIs for features not yet in backend
const mockData = {
  storeConfig: { storeName: 'Gemini E-Shop', address: '123 Web Dev Street', contactEmail: 'support@gemini-shop.com', contactPhone: '1800-1234', currency: 'USD' },
  paymentMethods: [
    { id: 1, name: 'Cash On Delivery (COD)', enabled: true, fee: 0, isDefault: true },
    { id: 2, name: 'Bank Transfer', enabled: true, fee: 0, isDefault: false },
  ],
  shippingProviders: [{ id: 1, name: 'Giao Hàng Nhanh (GHN)', enabled: true, baseFee: 25000, isDefault: true }],
  vouchers: [],
  transactions: [],
  returnRequests: [],
};

export const settingsAPI = {
  getNotificationSettings: () => Promise.resolve({ data: { newOrder: true, newUser: true, orderStatusChange: false, passwordChange: true } }),
  updateNotificationSettings: () => Promise.resolve({ data: { message: 'Settings updated' } }),
  getStoreConfig: () => Promise.resolve({ data: mockData.storeConfig }),
  updateStoreConfig: (config) => {
    mockData.storeConfig = { ...mockData.storeConfig, ...config };
    return Promise.resolve({ data: { message: 'Store config updated' } });
  },
};

export const paymentMethodsAPI = {
  getPaymentMethods: () => Promise.resolve({ data: mockData.paymentMethods }),
  updatePaymentMethod: (methodId, updates) => {
    const idx = mockData.paymentMethods.findIndex(m => m.id === methodId);
    if (idx > -1) {
      if (updates.isDefault) {
        mockData.paymentMethods = mockData.paymentMethods.map(m => ({ ...m, isDefault: m.id === methodId }));
      }
      mockData.paymentMethods[idx] = { ...mockData.paymentMethods[idx], ...updates };
      return Promise.resolve({ data: mockData.paymentMethods[idx] });
    }
    return Promise.reject(new Error('Payment method not found'));
  },
};

export const shippingAPI = {
  getShippingProviders: () => Promise.resolve({ data: mockData.shippingProviders }),
  updateShippingProvider: (providerId, updates) => {
    const idx = mockData.shippingProviders.findIndex(p => p.id === providerId);
    if (idx > -1) {
      if (updates.isDefault) {
        mockData.shippingProviders = mockData.shippingProviders.map(p => ({ ...p, isDefault: p.id === providerId }));
      }
      mockData.shippingProviders[idx] = { ...mockData.shippingProviders[idx], ...updates };
      return Promise.resolve({ data: mockData.shippingProviders[idx] });
    }
    return Promise.reject(new Error('Shipping provider not found'));
  },
};

export const promotionsAPI = {
  getVouchers: () => Promise.resolve({ data: mockData.vouchers }),
  createVoucher: (data) => {
    const voucher = { ...data, id: Date.now(), usageCount: 0 };
    mockData.vouchers.unshift(voucher);
    return Promise.resolve({ data: voucher });
  },
  updateVoucher: (id, updates) => {
    mockData.vouchers = mockData.vouchers.map(v => v.id === id ? { ...v, ...updates } : v);
    return Promise.resolve({ data: { message: 'Voucher updated' } });
  },
  deleteVoucher: (id) => {
    mockData.vouchers = mockData.vouchers.filter(v => v.id !== id);
    return Promise.resolve({ data: { message: 'Voucher deleted' } });
  },
};

export const paymentsAPI = {
  getTransactions: (params = {}) => Promise.resolve({ data: mockData.transactions.filter(t => !params.status || t.status === params.status) }),
  updateTransactionStatus: (id, status) => {
    const txn = mockData.transactions.find(t => t.transaction_id === id);
    if (txn) {
      txn.status = status;
      return Promise.resolve({ data: txn });
    }
    return Promise.reject(new Error('Transaction not found'));
  },
};

export const returnsAPI = {
  getReturnRequests: (params = {}) => Promise.resolve({ data: mockData.returnRequests.filter(r => !params.status || r.status === params.status) }),
  updateReturnRequestStatus: (id, status) => Promise.resolve({ data: { request_id: id, status } }),
  processRefund: (id, data) => Promise.resolve({ data: { request_id: id, ...data } }),
};

export const reportsAPI = {
  getDashboardStats: async () => {
    try {
      const [orders, users, products] = await Promise.all([
        api.get('/orders'),
        api.get('/users'),
        api.get('/products'),
      ]);

      const ordersList = orders.data.data || [];
      const usersList = users.data.data || [];
      const productsList = products.data.data || [];

      const totalRevenue = ordersList.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.total_amount, 0);

      const revenueByDay = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        revenueByDay[d.toISOString().split('T')[0]] = 0;
      }

      ordersList.filter(o => o.status === 'delivered').forEach(order => {
        const date = new Date(order.created_at).toISOString().split('T')[0];
        if (revenueByDay[date] !== undefined) revenueByDay[date] += order.total_amount;
      });

      const orderStatusCounts = ordersList.reduce((acc, o) => {
        acc[o.status] = (acc[o.status] || 0) + 1;
        return acc;
      }, {});

      return {
        data: {
          summary: { totalRevenue, totalOrders: ordersList.length, totalUsers: usersList.length, totalProducts: productsList.length },
          revenueChart: { labels: Object.keys(revenueByDay), data: Object.values(revenueByDay) },
          bestSellingProducts: { labels: [], data: [] },
          orderStatusChart: { labels: Object.keys(orderStatusCounts), data: Object.values(orderStatusCounts) },
        },
      };
    } catch (error) {
      handleApiError(error);
    }
  },
};

export default api;
