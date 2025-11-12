import React, { useState, useEffect } from 'react';
import { paymentMethodsAPI } from '../services/api';
import ToggleSwitch from '../components/ToggleSwitch';
import { CreditCardIcon } from '@heroicons/react/24/outline';

const PaymentMethods = () => {
  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    setLoading(true);
    try {
      const response = await paymentMethodsAPI.getPaymentMethods();
      setMethods(response.data);
    } catch (error) {
      console.error('Error loading payment methods:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleEnabled = async (methodId, enabled) => {
    setSaving(true);
    try {
      await paymentMethodsAPI.updatePaymentMethod(methodId, { enabled });
      loadPaymentMethods();
    } catch (error) {
      console.error('Error updating method status:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleFeeChange = async (methodId, fee) => {
    setSaving(true);
    try {
      await paymentMethodsAPI.updatePaymentMethod(methodId, { fee: parseFloat(fee) });
      loadPaymentMethods();
    } catch (error) {
      console.error('Error updating method fee:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (methodId) => {
    setSaving(true);
    try {
      await paymentMethodsAPI.updatePaymentMethod(methodId, { isDefault: true });
      loadPaymentMethods();
    } catch (error) {
      console.error('Error setting default method:', error);
    } finally {
      setSaving(false);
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
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Payment Methods Management</h1>

      <div className="bg-white shadow-lg overflow-hidden sm:rounded-lg">
        <ul className="divide-y divide-gray-200">
          {methods.map((method) => (
            <li key={method.id} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center text-sm font-medium text-gray-900">
                    <CreditCardIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                    {method.name}
                  </div>
                  <div className="mt-1 flex items-center text-sm text-gray-500">
                    Fee: 
                    <input
                      type="number"
                      value={method.fee}
                      onChange={(e) => handleFeeChange(method.id, e.target.value)}
                      className="ml-2 w-20 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      step="0.1"
                    />
                    %
                  </div>
                </div>
                <div className="ml-4 flex-shrink-0 flex items-center space-x-4">
                  <ToggleSwitch 
                    label=""
                    enabled={method.enabled}
                    setEnabled={(enabled) => handleToggleEnabled(method.id, enabled)}
                  />
                  <button
                    onClick={() => handleSetDefault(method.id)}
                    disabled={method.isDefault || saving}
                    className={`${method.isDefault ? 'bg-gray-300 text-gray-700 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white'} 
                      inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50`}
                  >
                    {method.isDefault ? 'Default' : 'Set Default'}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {methods.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-500">
            <p>No payment methods found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentMethods;
