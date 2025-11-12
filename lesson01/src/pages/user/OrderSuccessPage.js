import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

const OrderSuccessPage = () => {
  const { id } = useParams();

  return (
    <div className="bg-white shadow-lg rounded-lg p-12 text-center">
      <CheckCircleIcon className="h-20 w-20 text-green-500 mx-auto" />
      <h1 className="mt-6 text-3xl font-bold text-gray-800">Thank You For Your Order!</h1>
      <p className="mt-4 text-lg text-gray-600">
        Your order has been placed successfully.
      </p>
      <p className="mt-2 text-gray-600">
        Your Order ID is: <span className="font-medium text-gray-900">{id}</span>
      </p>
      <div className="mt-10 flex justify-center items-center space-x-4">
        <Link 
          to={`/profile/orders`} // Assuming a future route for all orders
          className="px-6 py-3 text-base font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
        >
          View My Orders
        </Link>
        <Link 
          to="/" 
          className="px-6 py-3 text-base font-medium text-indigo-700 bg-indigo-100 rounded-md hover:bg-indigo-200"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
