import React, { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { ShoppingCartIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useCart } from '../context/CartContext';

const UserLayout = () => {
  const { cartCount } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <header className="bg-white shadow-md sticky top-0 z-10">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-indigo-600">
            mDuc
          </Link>
          <div className="flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearchSubmit}>
              <input
                type="search"
                placeholder="Search for products..."
                className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="/cart" className="relative text-gray-600 hover:text-indigo-600">
              <ShoppingCartIcon className="h-7 w-7" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 flex items-center justify-center h-5 w-5 text-xs font-bold text-white bg-red-500 rounded-full">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link to="/profile" className="text-gray-600 hover:text-indigo-600">
              <UserCircleIcon className="h-7 w-7" />
            </Link>
            <Link to="/login" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
              Login
            </Link>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Outlet will render the matched child route element */}
        <Outlet />
      </main>

      <footer className="bg-white mt-12">
        <div className="container mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">mDuc</h3>
              <p className="mt-2 text-gray-600">Những gì bạn cần, chúng tôi có. mDuc</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Quick Links</h3>
              <ul className="mt-2 space-y-2">
                <li><Link to="/" className="text-gray-600 hover:text-indigo-600">Home</Link></li>
                <li><Link to="/profile/orders" className="text-gray-600 hover:text-indigo-600">My Orders</Link></li>
                <li><Link to="/support" className="text-gray-600 hover:text-indigo-600">Support</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Contact Us</h3>
              <p className="mt-2 text-gray-600">Email: 11december1999duc@gmail.com</p>
            </div>
          </div>
          <div className="mt-8 border-t border-gray-200 pt-6 text-center text-gray-500">
            <p>&copy; {new Date().getFullYear()} mDuc. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UserLayout;
