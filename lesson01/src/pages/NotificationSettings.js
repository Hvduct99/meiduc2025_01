import React, { useState, useEffect } from 'react';
import { settingsAPI } from '../services/api';
import ToggleSwitch from '../components/ToggleSwitch';

const NotificationSettings = () => {
  const [settings, setSettings] = useState({
    newOrder: true,
    newUser: true,
    orderStatusChange: false,
    passwordChange: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await settingsAPI.getNotificationSettings();
        setSettings(response.data);
      } catch (error) {
        console.error('Failed to fetch settings:', error);
        // Keep default settings on error
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSuccessMessage('');
    try {
      await settingsAPI.updateNotificationSettings(settings);
      setSuccessMessage('Settings saved successfully!');
      setTimeout(() => setSuccessMessage(''), 3000); // Hide message after 3s
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSuccessMessage('Failed to save settings. Please try again.');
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
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Notification Settings</h1>
      
      <div className="bg-white shadow-lg rounded-lg p-8">
        <div className="space-y-6">
          <ToggleSwitch 
            label="Email on New Order" 
            enabled={settings.newOrder}
            setEnabled={(value) => setSettings({ ...settings, newOrder: value })}
          />
          <ToggleSwitch 
            label="Email on New User Registration" 
            enabled={settings.newUser}
            setEnabled={(value) => setSettings({ ...settings, newUser: value })}
          />
          <ToggleSwitch 
            label="Email on Order Status Change" 
            enabled={settings.orderStatusChange}
            setEnabled={(value) => setSettings({ ...settings, orderStatusChange: value })}
          />
          <ToggleSwitch 
            label="Email on Password Change" 
            enabled={settings.passwordChange}
            setEnabled={(value) => setSettings({ ...settings, passwordChange: value })}
          />
        </div>

        <div className="mt-8 border-t border-gray-200 pt-6 flex justify-end items-center">
          {successMessage && (
            <span className="text-green-600 mr-4">{successMessage}</span>
          )}
          <button 
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
