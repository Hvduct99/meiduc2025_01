import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../services/api';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { CurrencyDollarIcon, ShoppingCartIcon, UsersIcon, CubeIcon } from '@heroicons/react/24/outline';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend);

const StatCard = ({ title, value, icon }) => (
  <div className="bg-white overflow-hidden shadow-lg rounded-xl p-5">
    <div className="flex items-center">
      <div className="flex-shrink-0 bg-gray-100 rounded-full p-4">{icon}</div>
      <div className="ml-5 w-0 flex-1">
        <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
        <dd className="text-2xl font-bold text-gray-900">{value}</dd>
      </div>
    </div>
  </div>
);

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await reportsAPI.getDashboardStats();
        setStats(response.data);
      } catch (error) {
        console.error("Failed to fetch report stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading || !stats) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const lineChartData = {
    labels: stats.revenueChart.labels,
    datasets: [{
      label: 'Revenue',
      data: stats.revenueChart.data,
      borderColor: 'rgb(79, 70, 229)',
      backgroundColor: 'rgba(79, 70, 229, 0.5)',
    }],
  };

  const barChartData = {
    labels: stats.bestSellingProducts.labels,
    datasets: [{
      label: 'Quantity Sold',
      data: stats.bestSellingProducts.data,
      backgroundColor: 'rgba(22, 163, 74, 0.5)',
      borderColor: 'rgb(22, 163, 74)',
      borderWidth: 1,
    }],
  };

  const pieChartData = {
    labels: stats.orderStatusChart.labels,
    datasets: [{
      label: 'Order Status',
      data: stats.orderStatusChart.data,
      backgroundColor: [
        'rgba(255, 159, 64, 0.5)', // Pending
        'rgba(54, 162, 235, 0.5)', // Confirmed
        'rgba(75, 192, 192, 0.5)', // Delivered
        'rgba(255, 99, 132, 0.5)', // Cancelled
        'rgba(153, 102, 255, 0.5)', // Shipped
      ],
    }],
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Reports & Statistics</h1>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard title="Total Revenue" value={`$${stats.summary.totalRevenue.toFixed(2)}`} icon={<CurrencyDollarIcon className="h-8 w-8 text-green-500" />} />
        <StatCard title="Total Orders" value={stats.summary.totalOrders} icon={<ShoppingCartIcon className="h-8 w-8 text-blue-500" />} />
        <StatCard title="Total Users" value={stats.summary.totalUsers} icon={<UsersIcon className="h-8 w-8 text-yellow-500" />} />
        <StatCard title="Total Products" value={stats.summary.totalProducts} icon={<CubeIcon className="h-8 w-8 text-red-500" />} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold mb-4">Revenue (Last 7 Days)</h2>
          <Line data={lineChartData} />
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold mb-4">Best Selling Products</h2>
          <Bar data={barChartData} />
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Order Status Distribution</h2>
          <div className="w-full lg:w-1/2 mx-auto">
            <Pie data={pieChartData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
