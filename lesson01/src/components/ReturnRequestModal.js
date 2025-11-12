import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';

const ReturnRequestModal = ({ isOpen, onClose, request, onUpdateRequestStatus }) => {
  if (!request) return null;

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={onClose}>
        <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
          <div className="fixed inset-0 bg-black bg-opacity-30" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95">
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900 flex justify-between items-center">
                  <span>Return Request #{request.request_id}</span>
                  <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><XMarkIcon className="h-5 w-5" /></button>
                </Dialog.Title>
                
                <div className="mt-4 space-y-4 text-sm text-gray-700">
                  <p><strong>Order ID:</strong> #{request.order_id}</p>
                  <p><strong>Customer:</strong> {request.customer_name}</p>
                  <p><strong>Date:</strong> {new Date(request.date).toLocaleString()}</p>
                  <p><strong>Status:</strong> {request.status}</p>
                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="font-semibold text-gray-800">Reason:</h4>
                    <p>{request.reason}</p>
                  </div>
                  {request.images && request.images.length > 0 && (
                    <div className="border-t border-gray-200 pt-4">
                      <h4 className="font-semibold text-gray-800 mb-2">Attached Images:</h4>
                      <div className="flex space-x-2">
                        {request.images.map((img, index) => (
                          <img key={index} src={img} alt={`Attachment ${index + 1}`} className="h-24 w-24 rounded-md object-cover" />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {request.status === 'Pending' && (
                  <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={() => onUpdateRequestStatus(request.request_id, 'Rejected')} className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"><XMarkIcon className="-ml-1 mr-2 h-5 w-5 text-red-500" />Reject</button>
                    <button onClick={() => onUpdateRequestStatus(request.request_id, 'Awaiting Refund')} className="inline-flex items-center rounded-md border border-transparent bg-green-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-green-700"><CheckIcon className="-ml-1 mr-2 h-5 w-5" />Approve</button>
                  </div>
                )}

              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ReturnRequestModal;
