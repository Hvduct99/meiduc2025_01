import React, { Fragment } from 'react';
import { Dialog, Transition, Tab } from '@headlessui/react';
import { XMarkIcon, EnvelopeIcon, LockClosedIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

const UserDetailsModal = ({ isOpen, onClose, user, onUpdateStatus, onOpenNotification }) => {
  if (!user) return null;

  const toggleStatus = () => {
    const newStatus = user.status === 'active' ? 'locked' : 'active';
    onUpdateStatus(user.user_id, newStatus);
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
              <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900 flex justify-between items-center">
                  <span>User Profile</span>
                  <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><XMarkIcon className="h-5 w-5" /></button>
                </Dialog.Title>

                <div className="mt-4 flex items-start space-x-6">
                  <div className="flex-shrink-0 text-center">
                     <div className="h-24 w-24 rounded-full bg-gray-200 flex items-center justify-center mx-auto">
                      <span className="text-4xl font-medium text-gray-600">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <h4 className="mt-2 text-xl font-bold text-gray-800">{user.name}</h4>
                    <p className="text-sm text-gray-500">{user.email}</p>
                    <span className={`mt-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {user.status}
                    </span>
                  </div>

                  <div className="flex-grow">
                    <Tab.Group>
                      <Tab.List className="flex space-x-1 rounded-xl bg-blue-900/20 p-1">
                        <Tab className={({ selected }) => classNames('w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700', 'ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2', selected ? 'bg-white shadow' : 'text-blue-100 hover:bg-white/[0.12] hover:text-white')}>Purchase History</Tab>
                        <Tab className={({ selected }) => classNames('w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700', 'ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2', selected ? 'bg-white shadow' : 'text-blue-100 hover:bg-white/[0.12] hover:text-white')}>Addresses</Tab>
                        <Tab className={({ selected }) => classNames('w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-blue-700', 'ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2', selected ? 'bg-white shadow' : 'text-blue-100 hover:bg-white/[0.12] hover:text-white')}>Wallet</Tab>
                      </Tab.List>
                      <Tab.Panels className="mt-2">
                        <Tab.Panel className="rounded-xl bg-gray-50 p-3 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 h-64 overflow-y-auto">
                          <ul className="divide-y divide-gray-200">
                            {user.purchaseHistory?.length > 0 ? user.purchaseHistory.map(order => (
                              <li key={order.order_id} className="py-2 text-sm">
                                Order #{order.order_id} - {new Date(order.created_at).toLocaleDateString()} - ${order.total.toFixed(2)} - <span className="font-semibold">{order.status}</span>
                              </li>
                            )) : <p className="text-sm text-gray-500 text-center py-4">No purchase history.</p>}
                          </ul>
                        </Tab.Panel>
                        <Tab.Panel className="rounded-xl bg-gray-50 p-3 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 h-64 overflow-y-auto">
                           <ul className="divide-y divide-gray-200">
                            {user.addresses?.length > 0 ? user.addresses.map((address, i) => (
                              <li key={i} className="py-2 text-sm">{address}</li>
                            )) : <p className="text-sm text-gray-500 text-center py-4">No saved addresses.</p>}
                          </ul>
                        </Tab.Panel>
                        <Tab.Panel className="rounded-xl bg-gray-50 p-3 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2 h-64 flex items-center justify-center">
                          <p className="text-lg">Wallet Balance: <span className="font-bold text-green-600">${user.walletBalance?.toFixed(2) || '0.00'}</span></p>
                        </Tab.Panel>
                      </Tab.Panels>
                    </Tab.Group>
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button onClick={onOpenNotification} className="inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"><EnvelopeIcon className="-ml-1 mr-2 h-5 w-5" />Send Notification</button>
                  <button onClick={toggleStatus} className={`inline-flex items-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white shadow-sm ${user.status === 'active' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}>
                    <LockClosedIcon className="-ml-1 mr-2 h-5 w-5" />
                    {user.status === 'active' ? 'Lock Account' : 'Unlock Account'}
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default UserDetailsModal;
