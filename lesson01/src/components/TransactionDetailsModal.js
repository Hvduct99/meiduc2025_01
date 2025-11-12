import React, { useState, useEffect, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const TransactionDetailsModal = ({ isOpen, onClose, transaction, onUpdateStatus }) => {
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    if (transaction) {
      setNewStatus(transaction.status);
    }
  }, [transaction]);

  if (!transaction) return null;

  const handleUpdate = () => {
    if (newStatus !== transaction.status) {
      onUpdateStatus(transaction.transaction_id, newStatus);
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={onClose}>
        <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
          <div className="fixed inset-0 bg-black bg-opacity-30" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95">
              <Dialog.Panel className="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900 flex justify-between items-center">
                  <span>Transaction Details</span>
                  <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><XMarkIcon className="h-5 w-5" /></button>
                </Dialog.Title>
                
                <div className="mt-4 space-y-2 text-sm text-gray-700">
                  <p><strong>Transaction ID:</strong> {transaction.transaction_id}</p>
                  <p><strong>Order ID:</strong> #{transaction.order_id}</p>
                  <p><strong>Customer:</strong> {transaction.customer_name}</p>
                  <p><strong>Amount:</strong> ${transaction.amount.toFixed(2)}</p>
                  <p><strong>Date:</strong> {new Date(transaction.date).toLocaleString()}</p>
                  <p><strong>Payment Gateway:</strong> {transaction.gateway}</p>
                  <p><strong>Reference Code:</strong> {transaction.reference_code || 'N/A'}</p>
                </div>

                <div className="mt-6 border-t border-gray-200 pt-4">
                  <h4 className="font-semibold text-gray-800 mb-2">Update Status Manually</h4>
                  <div className="flex items-center space-x-3">
                    <select 
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                      <option>Pending</option>
                      <option>Success</option>
                      <option>Failed</option>
                      <option>Refunded</option>
                    </select>
                    <button 
                      onClick={handleUpdate}
                      disabled={newStatus === transaction.status}
                      className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none disabled:opacity-50"
                    >
                      Update
                    </button>
                  </div>
                </div>

              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default TransactionDetailsModal;
