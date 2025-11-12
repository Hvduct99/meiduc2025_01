import React, { useState, useEffect } from 'react';
import { promotionsAPI } from '../services/api';
import VoucherForm from '../components/VoucherForm';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

const Promotions = () => {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState(null);

  useEffect(() => {
    loadVouchers();
  }, []);

  const loadVouchers = async () => {
    setLoading(true);
    try {
      const response = await promotionsAPI.getVouchers();
      setVouchers(response.data);
    } catch (error) {
      console.error('Error loading vouchers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (voucher = null) => {
    setSelectedVoucher(voucher);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedVoucher(null);
    setIsModalOpen(false);
  };

  const handleSave = async (formData) => {
    try {
      if (selectedVoucher) {
        await promotionsAPI.updateVoucher(selectedVoucher.id, formData);
      } else {
        await promotionsAPI.createVoucher(formData);
      }
      loadVouchers();
    } catch (error) {
      console.error('Error saving voucher:', error);
    } finally {
      handleCloseModal();
    }
  };

  const handleDelete = async (voucherId) => {
    if (window.confirm('Are you sure you want to delete this voucher?')) {
      try {
        await promotionsAPI.deleteVoucher(voucherId);
        loadVouchers();
      } catch (error) {
        console.error('Error deleting voucher:', error);
      }
    }
  };

  const getStatusColor = (status) => {
    return status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Promotions & Vouchers</h1>
        <button onClick={() => handleOpenModal()} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">
          <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
          Create Voucher
        </button>
      </div>

      <div className="bg-white shadow-lg overflow-hidden sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usage</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiry Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="7" className="text-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900 mx-auto"></div></td></tr>
            ) : vouchers.map((v) => (
              <tr key={v.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600">{v.code}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{v.type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{v.type === 'Percentage' ? `${v.value}%` : `$${v.value}`}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{v.usageCount} / {v.usageLimit}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(v.expiryDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(v.status)}`}>{v.status}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <button onClick={() => handleOpenModal(v)} className="p-2 rounded-full text-gray-400 hover:text-indigo-600 hover:bg-indigo-100"><PencilIcon className="h-5 w-5" /></button>
                  <button onClick={() => handleDelete(v.id)} className="p-2 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-100"><TrashIcon className="h-5 w-5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <VoucherForm isOpen={isModalOpen} onClose={handleCloseModal} onSave={handleSave} voucher={selectedVoucher} />
    </div>
  );
};

export default Promotions;
