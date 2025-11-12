import React, { useState, useEffect } from 'react';
import { usersAPI, ordersAPI } from '../services/api';
import { UsersIcon, ShoppingCartIcon, ClockIcon, BanknotesIcon } from '@heroicons/react/24/outline';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [usersRes, ordersRes] = await Promise.all([
        usersAPI.getUsers(),
        ordersAPI.getOrders(),
      ]);

      const users = usersRes.data;
      const orders = ordersRes.data;

      setStats({
        totalUsers: users.length,
        totalOrders: orders.length,
        pendingOrders: orders.filter(order => order.status === 'pending').length,
        totalRevenue: orders.reduce((sum, order) => sum + parseFloat(order.total), 0),
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          icon={<UsersIcon className="h-8 w-8 text-blue-500" />} 
          title="Total Users" 
          value={stats.totalUsers} 
        />
        <StatCard 
          icon={<ShoppingCartIcon className="h-8 w-8 text-green-500" />} 
          title="Total Orders" 
          value={stats.totalOrders} 
        />
        <StatCard 
          icon={<ClockIcon className="h-8 w-8 text-yellow-500" />} 
          title="Pending Orders" 
          value={stats.pendingOrders} 
        />
        <StatCard 
          icon={<BanknotesIcon className="h-8 w-8 text-red-500" />} 
          title="Total Revenue" 
          value={`$${stats.totalRevenue.toFixed(2)}`} 
        />
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value }) => (
  <div className="bg-white overflow-hidden shadow-lg rounded-xl">
    <div className="p-6 flex items-center">
      <div className="flex-shrink-0 bg-gray-100 rounded-full p-4">
        {icon}
      </div>
      <div className="ml-5 w-0 flex-1">
        <dl>
          <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
          <dd className="text-2xl font-bold text-gray-900">{value}</dd>
        </dl>
      </div>
    </div>
  </div>
);

export default Dashboard;