import React, { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { authAPI } from '../services/api';
import {
  HomeIcon,
  UsersIcon,
  ShoppingBagIcon,
  TagIcon, 
  TruckIcon, 
  CreditCardIcon, 
  ReceiptRefundIcon, 
  ReceiptPercentIcon, 
  ChartBarIcon, 
  Cog6ToothIcon, 
  ArrowRightOnRectangleIcon, 
  Bars3Icon, 
  XMarkIcon 
} from '@heroicons/react/24/outline';

const DashboardLayout = ({ user, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: HomeIcon, current: location.pathname === '/admin/dashboard' },
    { name: 'Users', href: '/admin/users', icon: UsersIcon, current: location.pathname === '/admin/users' },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingBagIcon, current: location.pathname === '/admin/orders' },
    { name: 'Products', href: '/admin/products', icon: TagIcon, current: location.pathname === '/admin/products' },
    { name: 'Promotions', href: '/admin/promotions', icon: ReceiptPercentIcon, current: location.pathname === '/admin/promotions' },
    { name: 'Reports', href: '/admin/reports', icon: ChartBarIcon, current: location.pathname === '/admin/reports' },
    { name: 'Shipping', href: '/admin/shipping', icon: TruckIcon, current: location.pathname === '/admin/shipping' },
    { name: 'Payments', href: '/admin/payments', icon: CreditCardIcon, current: location.pathname === '/admin/payments' },
    { name: 'Refunds', href: '/admin/refunds', icon: ReceiptRefundIcon, current: location.pathname === '/admin/refunds' },
    { name: 'Settings', href: '/admin/settings/notifications', icon: Cog6ToothIcon, current: location.pathname.startsWith('/admin/settings') },
  ];

  const settingsSubNavigation = [
    { name: 'Notifications', href: '/admin/settings/notifications', current: location.pathname === '/admin/settings/notifications' },
    { name: 'Payment Methods', href: '/admin/settings/payment-methods', current: location.pathname === '/admin/settings/payment-methods' },
    { name: 'System', href: '/admin/settings/system', current: location.pathname === '/admin/settings/system' },
  ];

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 flex z-40 md:hidden ${sidebarOpen ? 'transform transition-transform ease-in-out duration-300' : '-translate-x-full'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              type="button"
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <span className="sr-only">Close sidebar</span>
              <XMarkIcon className="h-6 w-6 text-white" />
            </button>
          </div>
          <SidebarContent navigation={navigation} settingsSubNavigation={settingsSubNavigation} user={user} onLogout={onLogout} location={location} />
        </div>
      </div>

      {/* Static sidebar for desktop */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <div className="flex flex-col h-0 flex-1 border-r border-gray-200 bg-white">
            <SidebarContent navigation={navigation} settingsSubNavigation={settingsSubNavigation} user={user} onLogout={onLogout} location={location} />
          </div>
        </div>
      </div>

      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        <div className="md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3">
          <button
            type="button"
            className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="sr-only">Open sidebar</span>
            <Bars3Icon className="h-6 w-6" />
          </button>
        </div>
        <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none">
          <div className="py-8 px-4 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

const SidebarContent = ({ navigation, settingsSubNavigation, user, onLogout, location }) => (
  <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
    <div className="flex items-center flex-shrink-0 px-4">
      <h1 className="text-2xl font-bold text-gray-800">Admin Panel</h1>
    </div>
    <nav className="mt-8 flex-1 px-2 space-y-1">
      {navigation.map((item) => (
        <div key={item.name}>
          <Link
            to={item.href}
            className={`${
              item.current
                ? 'bg-gray-100 text-gray-900'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
          >
            <item.icon className="mr-3 flex-shrink-0 h-6 w-6 text-gray-400 group-hover:text-gray-500" />
            {item.name}
          </Link>
          {item.name === 'Settings' && location.pathname.startsWith('/admin/settings') && (
            <div className="pl-9 mt-1 space-y-1">
              {settingsSubNavigation.map((subItem) => (
                <Link
                  key={subItem.name}
                  to={subItem.href}
                  className={`${
                    subItem.current
                      ? 'text-gray-900'
                      : 'text-gray-600 hover:text-gray-900'
                  } group flex items-center py-2 text-sm font-medium rounded-md`}
                >
                  {subItem.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      ))}
    </nav>
    <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
      <div className="flex-shrink-0 w-full group block">
        <div className="flex items-center">
          <div>
            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
              <span className="text-sm font-medium text-gray-700">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{user?.name}</p>
            <Link to="/profile" className="text-xs font-medium text-gray-500 group-hover:text-gray-700">
              View profile
            </Link>
          </div>
          <button
            onClick={onLogout}
            className="ml-auto bg-white p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <span className="sr-only">Logout</span>
            <ArrowRightOnRectangleIcon className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default DashboardLayout;