import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { ordersAPI } from '../../services/api';

const CheckoutPage = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  
  const [shippingAddress, setShippingAddress] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!shippingAddress.trim()) {
      setError('Shipping address is required.');
      return;
    }
    
    setIsProcessing(true);
    setError('');

    try {
      const orderData = {
        shippingAddress,
        cartItems,
      };
      const response = await ordersAPI.createOrder(orderData);
      
      // Order created successfully
      clearCart();
      navigate(`/order/success/${response.data.orderId}`);

    } catch (err) {
      setError('Failed to place order. Please try again.');
      console.error(err);
      setIsProcessing(false);
    }
  };

  if (cartItems.length === 0 && !isProcessing) {
    return (
        <div className="text-center py-20">
            <h1 className="text-3xl font-bold text-gray-800">Your Cart is Empty</h1>
            <p className="mt-4 text-gray-600">You must have items in your cart to check out.</p>
        </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Shipping Form */}
      <div className="lg:col-span-2 bg-white shadow-lg rounded-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Shipping Information</h1>
        <form onSubmit={handlePlaceOrder}>
          <div className="space-y-6">
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                Full Shipping Address
              </label>
              <div className="mt-1">
                <textarea
                  id="address"
                  name="address"
                  rows={4}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="123 Main St, Anytown, USA 12345"
                />
              </div>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400"
            >
              {isProcessing ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-1">
        <div className="bg-white shadow-lg rounded-lg p-6 sticky top-24">
          <h2 className="text-lg font-medium text-gray-900">Order Summary</h2>
          <ul role="list" className="divide-y divide-gray-200 mt-4">
            {cartItems.map((item) => (
              <li key={item.product_id} className="flex py-4">
                <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                  <img src={item.image_url} alt={item.name} className="h-full w-full object-cover object-center" />
                </div>
                <div className="ml-4 flex flex-1 flex-col text-sm">
                  <div className="flex justify-between font-medium text-gray-900">
                    <h3>{item.name}</h3>
                    <p className="ml-4">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                  <p className="text-gray-500">Qty: {item.quantity}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-200 pt-4 mt-4 space-y-2">
            <div className="flex items-center justify-between text-base font-medium text-gray-900">
              <p>Order total</p>
              <p>${cartTotal.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
