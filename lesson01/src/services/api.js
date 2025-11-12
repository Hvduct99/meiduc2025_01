import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- MOCK DATA ---
// Moved all mock data to the top for clarity and to avoid hoisting issues.

let mockUsers = [
  { user_id: 1, name: 'Nguyen Van A', email: 'a.nguyen@example.com', phone: '0901234567', role: 'customer', status: 'active', addresses: ['123 Le Loi, Quan 1, TP.HCM'], walletBalance: 50.00, joined_at: '2023-01-15T09:30:00Z' },
  { user_id: 2, name: 'Tran Thi B', email: 'b.tran@example.com', phone: '0907654321', role: 'customer', status: 'active', addresses: ['456 Nguyen Hue, Quan 1, TP.HCM'], walletBalance: 0.00, joined_at: '2023-02-20T14:00:00Z' },
  { user_id: 3, name: 'Le Van C', email: 'c.le@example.com', phone: '0912345678', role: 'customer', status: 'locked', addresses: ['789 Vo Van Tan, Quan 3, TP.HCM'], walletBalance: 120.50, joined_at: '2023-03-10T18:45:00Z' },
  { user_id: 4, name: 'Pham Van D', email: 'd.pham@example.com', phone: '0987654321', role: 'customer', status: 'active', addresses: [], walletBalance: 0.00, joined_at: '2023-04-05T11:00:00Z' },
  { user_id: 5, name: 'Admin User', email: 'admin@example.com', phone: '0909090909', role: 'admin', status: 'active', addresses: [], walletBalance: 0.00, joined_at: '2023-01-01T08:00:00Z' },
];

let mockProducts = [
  { id: 1, name: 'Laptop Pro', slug: 'laptop-pro', price: 1200.00, category: 'electronics', stock: 15, image: 'https://via.placeholder.com/400x400.png/0088aa?text=Laptop+Pro' },
  { id: 2, name: 'Wireless Mouse', slug: 'wireless-mouse', price: 30.00, category: 'accessories', stock: 100, image: 'https://via.placeholder.com/400x400.png/009944?text=Wireless+Mouse' },
  { id: 3, name: 'Mechanical Keyboard', slug: 'mechanical-keyboard', price: 150.00, category: 'accessories', stock: 50, image: 'https://via.placeholder.com/400x400.png/0011ee?text=Keyboard' },
  { id: 4, name: '4K Monitor', slug: '4k-monitor', price: 750.00, category: 'electronics', stock: 25, image: 'https://via.placeholder.com/400x400.png/aa0088?text=4K+Monitor' },
];

let mockOrders = [
  {
    order_id: 1001,
    user_name: 'Nguyen Van A',
    user_email: 'a.nguyen@example.com',
    total: 1250.00,
    status: 'delivered',
    created_at: '2023-10-26T10:00:00Z',
    shipping_address: '123 Le Loi, Quan 1, TP.HCM',
    shipping_method: 'Express',
    payment_method: 'Credit Card',
    items: [
      { product_id: 1, product_name: 'Laptop Pro', quantity: 1, price: 1200.00 },
      { product_id: 2, product_name: 'Wireless Mouse', quantity: 1, price: 30.00 }
    ]
  },
];

let mockStoreConfig = {
  storeName: 'Gemini E-Shop',
  address: '123 Web Dev Street, Internet City',
  contactEmail: 'support@gemini-shop.com',
  contactPhone: '1800-1234',
  currency: 'USD',
};

let mockPaymentMethods = [
  { id: 1, name: 'Cash On Delivery (COD)', enabled: true, fee: 0, isDefault: true },
  { id: 2, name: 'Bank Transfer', enabled: true, fee: 0, isDefault: false },
];

let mockTransactions = [
  { transaction_id: 'TXN123456789', order_id: 1001, customer_name: 'Nguyen Van A', amount: 1250.00, status: 'Success', date: '2023-10-26T10:00:05Z', gateway: 'Credit Card', reference_code: 'CH_1J3K4L5M6N7O8P9Q' },
];

let mockReturnRequests = [
  { request_id: 1, order_id: 1001, customer_name: 'Nguyen Van A', reason: 'Sản phẩm bị lỗi, không hoạt động.', images: ['https://via.placeholder.com/150/FF0000/FFFFFF?text=Error1'], status: 'Pending', date: '2023-10-28T10:00:00Z', refundDetails: null },
];

let mockVouchers = [
  { id: 1, code: 'SUMMER25', type: 'Percentage', value: 25, usageCount: 10, usageLimit: 100, expiryDate: '2024-08-31', status: 'Active' },
];

let mockShippingProviders = [
  { id: 1, name: 'Giao Hàng Nhanh (GHN)', enabled: true, baseFee: 25000, isDefault: true },
  { id: 2, name: 'Giao Hàng Tiết Kiệm (GHTK)', enabled: true, baseFee: 20000, isDefault: false },
];


// --- MOCK API IMPLEMENTATIONS ---

export const authAPI = {
  login: (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const adminUser = mockUsers.find(u => u.role === 'admin');
        if (email === adminUser.email && password === 'admin123') {
          const token = 'mock-jwt-token-for-admin';
          resolve({ data: { token, user: adminUser } });
          return;
        }
        const customer = mockUsers.find(u => u.email === email && u.role === 'customer');
        if (customer && password === 'password') {
          const token = `mock-jwt-token-for-${customer.user_id}`;
          resolve({ data: { token, user: customer } });
          return;
        }
        reject({ response: { data: { message: 'Failed to login. Please check your credentials.' } } });
      }, 500);
    });
  },
  register: (name, email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (mockUsers.find(u => u.email === email)) {
          reject({ response: { data: { message: 'User with this email already exists.' } } });
          return;
        }
        const newUser = {
          user_id: Date.now(),
          name,
          email,
          phone: '',
          role: 'customer',
          status: 'active',
          addresses: [],
          walletBalance: 0,
          joined_at: new Date().toISOString(),
        };
        mockUsers.push(newUser);
        const token = `mock-jwt-token-for-${newUser.user_id}`;
        resolve({ data: { token, user: newUser } });
      }, 500);
    });
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
  isAuthenticated: () => !!localStorage.getItem('token'),
};

export const usersAPI = {
  getUsers: (params = {}) => {
    return new Promise(resolve => {
      setTimeout(() => {
        let filteredUsers = [...mockUsers];
        if (params.search) {
          const searchTerm = params.search.toLowerCase();
          filteredUsers = filteredUsers.filter(user => 
            user.name.toLowerCase().includes(searchTerm) || 
            user.email.toLowerCase().includes(searchTerm)
          );
        }
        if (params.role) {
          filteredUsers = filteredUsers.filter(user => user.role === params.role);
        }
        resolve({ data: filteredUsers });
      }, 300);
    });
  },
  getUserDetails: (userId) => {
    return new Promise(resolve => {
      setTimeout(() => {
        const user = mockUsers.find(u => u.user_id === userId);
        if (user) {
          const purchaseHistory = mockOrders.filter(o => o.user_email === user.email);
          resolve({ data: { ...user, purchaseHistory } });
        } else {
          resolve({ data: null, status: 404 });
        }
      }, 300);
    });
  },
  updateUser: (userId, updates) => {
    return new Promise(resolve => {
      setTimeout(() => {
        mockUsers = mockUsers.map(user => 
          user.user_id === userId ? { ...user, ...updates } : user
        );
        resolve({ data: { message: 'User updated' } });
      }, 300);
    });
  },
  deleteUser: (userId) => {
    return new Promise(resolve => {
      setTimeout(() => {
        mockUsers = mockUsers.filter(u => u.user_id !== userId);
        resolve({ data: { message: 'User deleted' } });
      }, 300);
    });
  },
  inviteAdmin: (email, role) => {
    return new Promise(resolve => {
      setTimeout(() => {
        const newUser = {
          user_id: Date.now(),
          name: 'New Admin (Invited)',
          email: email,
          phone: 'N/A',
          role: role,
          status: 'active',
          addresses: [],
          walletBalance: 0,
          joined_at: new Date().toISOString(),
        };
        mockUsers.push(newUser);
        resolve({ data: newUser });
      }, 300);
    });
  },
};

export const ordersAPI = {
  createOrder: (orderData) => {
    return new Promise(resolve => {
      setTimeout(() => {
        const newOrder = {
          order_id: Date.now(),
          user_name: orderData.userName,
          user_email: orderData.userEmail,
          total: orderData.total,
          status: 'processing',
          created_at: new Date().toISOString(),
          shipping_address: orderData.shippingAddress,
          shipping_method: 'Express',
          payment_method: orderData.paymentMethod,
          items: orderData.items,
        };
        mockOrders.unshift(newOrder);
        resolve({ data: newOrder });
      }, 500);
    });
  },
  getMyOrders: () => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: mockOrders });
      }, 500);
    });
  },
  getOrderDetails: (orderId) => {
    return new Promise(resolve => {
      setTimeout(() => {
        const order = mockOrders.find(o => o.order_id === parseInt(orderId));
        resolve({ data: order });
      }, 500);
    });
  },
  getOrders: (params = {}) => {
    return new Promise(resolve => {
      setTimeout(() => {
        let filteredOrders = mockOrders.map(order => ({
          order_id: order.order_id,
          user_name: order.user_name,
          user_email: order.user_email,
          total: order.total,
          status: order.status,
          created_at: order.created_at,
        }));
        if (params.search) {
          const searchTerm = params.search.toLowerCase();
          filteredOrders = filteredOrders.filter(order => 
            order.user_name.toLowerCase().includes(searchTerm) ||
            order.user_email.toLowerCase().includes(searchTerm) ||
            order.order_id.toString().includes(searchTerm)
          );
        }
        if (params.status) {
          filteredOrders = filteredOrders.filter(order => order.status === params.status);
        }
        resolve({ data: filteredOrders });
      }, 500);
    });
  },
  updateOrderStatus: (orderId, newStatus) => {
    return new Promise(resolve => {
      setTimeout(() => {
        mockOrders = mockOrders.map(order => 
          order.order_id === orderId ? { ...order, status: newStatus } : order
        );
        resolve({ data: { message: 'Order status updated' } });
      }, 500);
    });
  },
};

export const productsAPI = {
  getProducts: (params = {}) => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: mockProducts });
      }, 300);
    });
  },
  getProductBySlug: (slug) => {
    return new Promise(resolve => {
      setTimeout(() => {
        const product = mockProducts.find(p => p.slug === slug);
        resolve({ data: product });
      }, 300);
    });
  },
  createProduct: (product) => {
    return new Promise(resolve => {
      setTimeout(() => {
        const newProduct = { ...product, id: Date.now(), slug: product.name.toLowerCase().replace(/\s+/g, '-') };
        mockProducts.unshift(newProduct);
        resolve({ data: newProduct });
      }, 300);
    });
  },
  updateProduct: (productId, updates) => {
    return new Promise(resolve => {
      setTimeout(() => {
        mockProducts = mockProducts.map(p => p.id === productId ? { ...p, ...updates } : p);
        resolve({ data: { message: 'Product updated' } });
      }, 300);
    });
  },
  deleteProduct: (productId) => {
    return new Promise(resolve => {
      setTimeout(() => {
        mockProducts = mockProducts.filter(p => p.id !== productId);
        resolve({ data: { message: 'Product deleted' } });
      }, 300);
    });
  },
};

export const settingsAPI = {
  getNotificationSettings: () => {
    return new Promise(resolve => {
      setTimeout(() => {
        const settings = { newOrder: true, newUser: true, orderStatusChange: false, passwordChange: true };
        resolve({ data: settings });
      }, 500);
    });
  },
  updateNotificationSettings: (settings) => {
    return new Promise(resolve => {
      setTimeout(() => {
        console.log('Saving settings:', settings);
        resolve({ data: { message: 'Settings updated successfully' } });
      }, 500);
    });
  },
  getStoreConfig: () => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: mockStoreConfig });
      }, 300);
    });
  },
  updateStoreConfig: (config) => {
    return new Promise(resolve => {
      setTimeout(() => {
        mockStoreConfig = { ...mockStoreConfig, ...config };
        resolve({ data: { message: 'Store config updated' } });
      }, 300);
    });
  },
}; 

export const paymentMethodsAPI = {
  getPaymentMethods: () => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: mockPaymentMethods });
      }, 300);
    });
  },
  updatePaymentMethod: (methodId, updates) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const methodIndex = mockPaymentMethods.findIndex(m => m.id === methodId);
        if (methodIndex > -1) {
          if (updates.isDefault) {
            mockPaymentMethods = mockPaymentMethods.map(m => 
              m.id === methodId ? { ...m, ...updates, isDefault: true } : { ...m, isDefault: false }
            );
          } else {
            mockPaymentMethods[methodIndex] = { ...mockPaymentMethods[methodIndex], ...updates };
          }
          resolve({ data: mockPaymentMethods[methodIndex] });
        } else {
          reject({ message: "Payment method not found" });
        }
      }, 300);
    });
  },
};

export const paymentsAPI = {
  getTransactions: (params = {}) => {
    return new Promise(resolve => {
      setTimeout(() => {
        let results = [...mockTransactions];
        if (params.status) {
          results = results.filter(t => t.status === params.status);
        }
        if (params.search) {
          const search = params.search.toLowerCase();
          results = results.filter(t => 
            t.transaction_id.toLowerCase().includes(search) ||
            t.customer_name.toLowerCase().includes(search) ||
            t.order_id.toString().includes(search)
          );
        }
        resolve({ data: results });
      }, 300);
    });
  },
  updateTransactionStatus: (transactionId, newStatus) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const transaction = mockTransactions.find(t => t.transaction_id === transactionId);
        if (transaction) {
          transaction.status = newStatus;
          resolve({ data: { ...transaction } });
        } else {
          reject({ message: "Transaction not found" });
        }
      }, 300);
    });
  },
};

export const returnsAPI = {
  getReturnRequests: (params = {}) => {
    return new Promise(resolve => {
      setTimeout(() => {
        let results = [...mockReturnRequests];
        if (params.status) {
          results = results.filter(r => r.status === params.status);
        }
        resolve({ data: results });
      }, 300);
    });
  },
  updateReturnRequestStatus: (requestId, newStatus) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const requestIndex = mockReturnRequests.findIndex(r => r.request_id === requestId);
        if (requestIndex > -1) {
          mockReturnRequests[requestIndex].status = newStatus;
          resolve({ data: mockReturnRequests[requestIndex] });
        } else {
          reject({ message: "Return request not found" });
        }
      }, 300);
    });
  },
  processRefund: (requestId, refundData) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const requestIndex = mockReturnRequests.findIndex(r => r.request_id === requestId);
        if (requestIndex > -1) {
          mockReturnRequests[requestIndex].status = 'Completed';
          mockReturnRequests[requestIndex].refundDetails = { ...refundData, refunded_at: new Date().toISOString() };
          resolve({ data: mockReturnRequests[requestIndex] });
        } else {
          reject({ message: "Return request not found" });
        }
      }, 300);
    });
  },
};

export const promotionsAPI = {
  getVouchers: () => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: mockVouchers });
      }, 300);
    });
  },
  createVoucher: (voucherData) => {
    return new Promise(resolve => {
      setTimeout(() => {
        const newVoucher = { ...voucherData, id: Date.now(), usageCount: 0 };
        mockVouchers.unshift(newVoucher);
        resolve({ data: newVoucher });
      }, 300);
    });
  },
  updateVoucher: (voucherId, updates) => {
    return new Promise(resolve => {
      setTimeout(() => {
        mockVouchers = mockVouchers.map(v => v.id === voucherId ? { ...v, ...updates } : v);
        resolve({ data: { message: 'Voucher updated' } });
      }, 300);
    });
  },
  deleteVoucher: (voucherId) => {
    return new Promise(resolve => {
      setTimeout(() => {
        mockVouchers = mockVouchers.filter(v => v.id !== voucherId);
        resolve({ data: { message: 'Voucher deleted' } });
      }, 300);
    });
  },
};

export const reportsAPI = {
  getDashboardStats: () => {
    return new Promise(resolve => {
      setTimeout(() => {
        const totalRevenue = mockOrders.filter(o => o.status === 'delivered').reduce((sum, order) => sum + order.total, 0);
        const totalOrders = mockOrders.length;
        const totalUsers = mockUsers.length;
        const totalProducts = mockProducts.length;
        const revenueByDay = {};
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dateString = d.toISOString().split('T')[0];
          revenueByDay[dateString] = 0;
        }
        mockOrders.forEach(order => {
          if (order.status === 'delivered') {
            const orderDate = new Date(order.created_at).toISOString().split('T')[0];
            if (revenueByDay[orderDate] !== undefined) {
              revenueByDay[orderDate] += order.total;
            }
          }
        });
        const productSales = {};
        mockOrders.forEach(order => {
          if (order.items) {
            order.items.forEach(item => {
              productSales[item.product_name] = (productSales[item.product_name] || 0) + item.quantity;
            });
          }
        });
        const bestSellingProducts = Object.entries(productSales)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5);
        const orderStatusCounts = mockOrders.reduce((acc, order) => {
          acc[order.status] = (acc[order.status] || 0) + 1;
          return acc;
        }, {});

        resolve({ data: { 
          summary: { totalRevenue, totalOrders, totalUsers, totalProducts },
          revenueChart: { labels: Object.keys(revenueByDay), data: Object.values(revenueByDay) },
          bestSellingProducts: { labels: bestSellingProducts.map(p => p[0]), data: bestSellingProducts.map(p => p[1]) },
          orderStatusChart: { labels: Object.keys(orderStatusCounts), data: Object.values(orderStatusCounts) },
        } });
      }, 500);
    });
  },
};

export const shippingAPI = {
  getShippingProviders: () => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ data: mockShippingProviders });
      }, 300);
    });
  },
  updateShippingProvider: (providerId, updates) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const providerIndex = mockShippingProviders.findIndex(p => p.id === providerId);
        if (providerIndex > -1) {
          if (updates.isDefault) {
            mockShippingProviders = mockShippingProviders.map(p => 
              p.id === providerId ? { ...p, ...updates, isDefault: true } : { ...p, isDefault: false }
            );
          } else {
            mockShippingProviders[providerIndex] = { ...mockShippingProviders[providerIndex], ...updates };
          }
          resolve({ data: mockShippingProviders[providerIndex] });
        } else {
          reject({ message: "Shipping provider not found" });
        }
      }, 300);
    });
  },
};

export default api;