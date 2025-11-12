import React, { useState, useEffect } from 'react';
import { Tab } from '@headlessui/react';
import { settingsAPI, usersAPI } from '../services/api';

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

const StoreConfig = () => {
  const [config, setConfig] = useState({ storeName: '', address: '', contactEmail: '', contactPhone: '', currency: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsAPI.getStoreConfig().then(res => setConfig(res.data));
  }, []);

  const handleChange = (e) => {
    setConfig({ ...config, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsAPI.updateStoreConfig(config);
      alert('Store configuration saved!');
    } catch (error) {
      alert('Failed to save configuration.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Store Name</label>
          <input type="text" name="storeName" value={config.storeName} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Currency</label>
          <input type="text" name="currency" value={config.currency} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Address</label>
          <input type="text" name="address" value={config.address} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Contact Email</label>
          <input type="email" name="contactEmail" value={config.contactEmail} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Contact Phone</label>
          <input type="tel" name="contactPhone" value={config.contactPhone} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
        </div>
      </div>
      <div className="flex justify-end">
        <button onClick={handleSave} disabled={saving} className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50">
          {saving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>
    </div>
  );
};

const AdminManagement = () => {
  const [admins, setAdmins] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Order Manager');

  useEffect(() => {
    usersAPI.getUsers({ role: 'admin' }).then(res => setAdmins(res.data));
  }, []);

  const handleInvite = async () => {
    if (!inviteEmail) return alert('Please enter an email to invite.');
    try {
      await usersAPI.inviteAdmin(inviteEmail, inviteRole);
      alert(`Invitation sent to ${inviteEmail}`);
      usersAPI.getUsers({ role: 'admin' }).then(res => setAdmins(res.data)); // Refresh list
      setInviteEmail('');
    } catch (error) {
      alert('Failed to send invitation.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Invite New Admin</h3>
        <div className="mt-4 flex items-end gap-4">
          <div className="flex-grow">
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" placeholder="admin@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select value={inviteRole} onChange={e => setInviteRole(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
              <option>Order Manager</option>
              <option>Content Manager</option>
              <option>Super Admin</option>
            </select>
          </div>
          <button onClick={handleInvite} className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">Invite</button>
        </div>
      </div>
      <div>
        <h3 className="text-lg font-medium text-gray-900">Current Admins</h3>
        <ul className="mt-4 divide-y divide-gray-200 border-t border-b">
          {admins.map(admin => (
            <li key={admin.user_id} className="py-3 flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-900">{admin.name}</p>
                <p className="text-sm text-gray-500">{admin.email}</p>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">{admin.role}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const SystemSettings = () => {
  const tabs = ['Store Configuration', 'Admin Management'];

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">System Settings</h1>
      <div className="w-full">
        <Tab.Group>
          <Tab.List className="flex space-x-1 rounded-xl bg-blue-900/20 p-1">
            {tabs.map((tab) => (
              <Tab key={tab} className={({ selected }) => classNames('w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700', 'ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2', selected ? 'bg-white shadow' : 'text-blue-100 hover:bg-white/[0.12] hover:text-white')}>
                {tab}
              </Tab>
            ))}
          </Tab.List>
          <Tab.Panels className="mt-2">
            <Tab.Panel className="rounded-xl bg-white p-6 shadow-lg">{<StoreConfig />}</Tab.Panel>
            <Tab.Panel className="rounded-xl bg-white p-6 shadow-lg">{<AdminManagement />}</Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
};

export default SystemSettings;
