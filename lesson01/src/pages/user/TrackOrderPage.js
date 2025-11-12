import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ordersAPI } from '../../services/api';
import { UserCircleIcon, MapPinIcon, CalendarIcon, TagIcon } from '@heroicons/react/24/outline';

const TrackOrderPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await ordersAPI.getOrderDetails(id);
        setOrder(response.data.data);
      } catch (err) {
        if (err.response && err.response.status === 403) {
          setError('You are not authorized to view this order.');
        } else {
          setError('Order not found or an error occurred.');
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  const getStatusColor = (status) => {
    const colors = {
      Pending: 'bg-yellow-100 text-yellow-800',
      Confirmed: 'bg-blue-100 text-blue-800',
      Processing: 'bg-indigo-100 text-indigo-800',
      Shipped: 'bg-purple-100 text-purple-800',
      Delivered: 'bg-green-100 text-green-800',
      Cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin rounded-full h-24 w-24 border-t-2 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading Order Details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600 font-semibold">{error}</p>
        <Link to="/profile/orders" className="mt-6 inline-block px-6 py-3 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
          Back to My Orders
        </Link>
      </div>
    );
  }

  if (!order) {
    return null; // Should be handled by the error state, but as a fallback.
  }

  return (
    <div className="bg-white shadow-lg rounded-lg p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Order #{order.order_id}</h1>
        <span className={`inline-flex px-4 py-2 text-base font-semibold leading-5 rounded-full ${getStatusColor(order.status)}`}>
          {order.status}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        {/* Order Summary */}
        <div>
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Order Summary</h2>
          <div className="space-y-2 text-gray-600">
            <p className="flex items-center"><CalendarIcon className="h-5 w-5 mr-2" /> Order Date: {new Date(order.created_at).toLocaleDateString()}</p>
            <p className="flex items-center"><UserCircleIcon className="h-5 w-5 mr-2" /> Customer: {order.user_name} ({order.user_email})</p>
            <p className="flex items-center"><TagIcon className="h-5 w-5 mr-2" /> Total Amount: <span className="font-bold text-gray-900">${order.total_amount.toFixed(2)}</span></p>
          </div>
        </div>

        {/* Shipping Information */}
        <div>
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Shipping Information</h2>
          <p className="flex items-start text-gray-600"><MapPinIcon className="h-5 w-5 mr-2 mt-1" /> {order.shipping_address}</p>
        </div>
      </div>

      {/* Order Items */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Items in Order</h2>
        <div className="border-t border-gray-200">
          {order.items && order.items.length > 0 ? (
            <ul role="list" className="divide-y divide-gray-200">
              {order.items.map((item) => (
                <li key={item.order_item_id} className="flex py-4">
                  <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                    <img src={item.product_image} alt={item.product_name} className="h-full w-full object-cover object-center" />
                  </div>
                  <div className="ml-4 flex flex-1 flex-col">
                    <div>
                      <div className="flex justify-between text-base font-medium text-gray-900">
                        <h3><Link to={`/product/${item.product_slug}`} className="hover:text-indigo-600">{item.product_name}</Link></h3>
                        <p className="ml-4">${(item.price_at_purchase * item.quantity).toFixed(2)}</p>
                      </div>
                      <p className="mt-1 text-sm text-gray-500">Price: ${item.price_at_purchase.toFixed(2)}</p>
                    </div>
                    <div className="flex flex-1 items-end justify-between text-sm">
                      <p className="text-gray-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 py-4">No items found for this order.</p>
          )}
        </div>
      </div>

      <div className="mt-8 text-right">
        <Link to="/profile/orders" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
          Back to My Orders
        </Link>
      </div>
    </div>
  );
};

export default TrackOrderPage;
