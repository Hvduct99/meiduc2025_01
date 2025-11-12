import React, { useState, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

const ProcessRefundModal = ({ isOpen, onClose, request, onConfirmRefund }) => {
  const [method, setMethod] = useState('Bank Transfer');
  const [referenceId, setReferenceId] = useState('');

  if (!request) return null;

  const handleConfirm = () => {
    if (!referenceId) {
      alert('Please enter a transaction/reference ID.');
      return;
    }
    const refundData = {
      method,
      amount: request.amount, // Assuming amount is part of the request object
      refund_txn_id: referenceId,
    };
    onConfirmRefund(request.request_id, refundData);
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-20" onClose={onClose}>
        <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95">
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900">
                  Process Refund for Request #{request.request_id}
                </Dialog.Title>
                <div className="mt-4 space-y-4">
                  <p className="text-sm text-gray-600">Refunding for Order #{request.order_id}.</p>
                  <div>
                    <label htmlFor="refund-method" className="block text-sm font-medium text-gray-700">Refund Method</label>
                    <select
                      id="refund-method"
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                      <option>Bank Transfer</option>
                      <option>E-wallet</option>
                      <option>ShopeePay</option>
                      <option>Store Credit</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="reference-id" className="block text-sm font-medium text-gray-700">Transaction / Reference ID</label>
                    <input
                      type="text"
                      id="reference-id"
                      value={referenceId}
                      onChange={(e) => setReferenceId(e.target.value)}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      placeholder="Enter the refund transaction ID"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-2">
                  <button type="button" onClick={onClose} className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50">Cancel</button>
                  <button type="button" onClick={handleConfirm} className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">Confirm Refund</button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ProcessRefundModal;
