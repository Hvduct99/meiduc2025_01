import React, { useState, useEffect } from 'react';
import { shippingAPI } from '../services/api';
import ToggleSwitch from '../components/ToggleSwitch';
import { TruckIcon } from '@heroicons/react/24/outline';

const Shipping = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadShippingProviders();
  }, []);

  const loadShippingProviders = async () => {
    setLoading(true);
    try {
      const response = await shippingAPI.getShippingProviders();
      setProviders(response.data);
    } catch (error) {
      console.error('Error loading shipping providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleEnabled = async (providerId, enabled) => {
    setSaving(true);
    try {
      await shippingAPI.updateShippingProvider(providerId, { enabled });
      loadShippingProviders();
    } catch (error) {
      console.error('Error updating provider status:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleFeeChange = async (providerId, fee) => {
    setSaving(true);
    try {
      await shippingAPI.updateShippingProvider(providerId, { baseFee: parseFloat(fee) });
      loadShippingProviders();
    } catch (error) {
      console.error('Error updating provider fee:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (providerId) => {
    setSaving(true);
    try {
      await shippingAPI.updateShippingProvider(providerId, { isDefault: true });
      loadShippingProviders();
    } catch (error) {
      console.error('Error setting default provider:', error);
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
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Shipping Providers Management</h1>

      <div className="bg-white shadow-lg overflow-hidden sm:rounded-lg">
        <ul className="divide-y divide-gray-200">
          {providers.map((provider) => (
            <li key={provider.id} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center text-sm font-medium text-gray-900">
                    <TruckIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                    {provider.name}
                  </div>
                  <div className="mt-1 flex items-center text-sm text-gray-500">
                    Base Fee: 
                    <input
                      type="number"
                      value={provider.baseFee}
                      onChange={(e) => handleFeeChange(provider.id, e.target.value)}
                      className="ml-2 w-28 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      step="1000"
                    />
                    VND
                  </div>
                </div>
                <div className="ml-4 flex-shrink-0 flex items-center space-x-4">
                  <ToggleSwitch 
                    label=""
                    enabled={provider.enabled}
                    setEnabled={(enabled) => handleToggleEnabled(provider.id, enabled)}
                  />
                  <button
                    onClick={() => handleSetDefault(provider.id)}
                    disabled={provider.isDefault || saving}
                    className={`${provider.isDefault ? 'bg-gray-300 text-gray-700 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white'} 
                      inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50`}
                  >
                    {provider.isDefault ? 'Default' : 'Set Default'}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {providers.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-500">
            <p>No shipping providers found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Shipping;