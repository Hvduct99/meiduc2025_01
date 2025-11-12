import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Layout Components
import UserLayout from './layouts/UserLayout';
import ProfileLayout from './layouts/ProfileLayout';
import DashboardLayout from './components/DashboardLayout';

// Page Components
// User Pages
import HomePage from './pages/user/HomePage';
import LoginPage from './pages/user/LoginPage';
import RegisterPage from './pages/user/RegisterPage';
import ProfilePage from './pages/user/ProfilePage';
import OrdersListPage from './pages/user/OrdersListPage';
import SettingsPage from './pages/user/SettingsPage';
import ProductDetailsPage from './pages/user/ProductDetailsPage';
import CartPage from './pages/user/CartPage';
import CheckoutPage from './pages/user/CheckoutPage';
import OrderSuccessPage from './pages/user/OrderSuccessPage';
import TrackOrderPage from './pages/user/TrackOrderPage';
import SearchPage from './pages/user/SearchPage';
import CategoryPage from './pages/user/CategoryPage';
import NotFoundPage from './pages/user/NotFoundPage';

// Admin Pages
import AdminLogin from './components/AdminLogin'; // This might be deprecated in favor of the new LoginPage
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Orders from './pages/Orders';
import Shipping from './pages/Shipping';
import Payments from './pages/Payments';
import Refunds from './pages/Refunds';
import NotificationSettings from './pages/NotificationSettings';
import PaymentMethods from './pages/PaymentMethods';
import SystemSettings from './pages/SystemSettings';
import Promotions from './pages/Promotions';
import Reports from './pages/Reports';
import Products from './pages/Products';

// Helper Components
import ProtectedRoute from './components/ProtectedRoute';
import { authAPI } from './services/api';
import { CartProvider } from './context/CartContext';


function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in from a previous session
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (authData) => {
    const { token, user } = authData;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };

  const handleLogout = () => {
    authAPI.logout(); // Clears localStorage
    setUser(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <CartProvider>
      <Router>
        <Routes>
          {/* USER-FACING ROUTES */}
          <Route element={<UserLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
            <Route path="/register" element={<RegisterPage onLogin={handleLogin} />} />
            <Route path="/product/:slug" element={<ProductDetailsPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/order/success/:id" element={<OrderSuccessPage />} />
            <Route path="/order/:id" element={<TrackOrderPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            
            {/* Protected User Routes */}
            <Route element={<ProtectedRoute user={user} allowedRoles={['customer', 'admin']} />}>
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/profile" element={<ProfileLayout />}>
                <Route index element={<ProfilePage />} />
                <Route path="orders" element={<OrdersListPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Route>
          </Route>

          {/* ADMIN ROUTES */}
          <Route element={<ProtectedRoute user={user} allowedRoles={['admin']} redirectPath="/login" />}>
            <Route path="/admin" element={<DashboardLayout user={user} onLogout={handleLogout} />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="users" element={<Users />} />
              <Route path="orders" element={<Orders />} />
              <Route path="products" element={<Products />} />
              <Route path="promotions" element={<Promotions />} />
              <Route path="reports" element={<Reports />} />
              <Route path="shipping" element={<Shipping />} />
              <Route path="payments" element={<Payments />} />
              <Route path="refunds" element={<Refunds />} />
              <Route path="settings/notifications" element={<NotificationSettings />} />
              <Route path="settings/payment-methods" element={<PaymentMethods />} />
              <Route path="settings/system" element={<SystemSettings />} />
            </Route>
          </Route>
          
          {/* Fallback for old admin login, can be removed later */}
          <Route path="/admin-login" element={<AdminLogin onLogin={handleLogin} />} />

          {/* NOT FOUND ROUTE */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </CartProvider>
  );
}

export default App;
