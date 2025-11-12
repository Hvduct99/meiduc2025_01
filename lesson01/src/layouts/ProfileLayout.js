import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { UserCircleIcon, ShoppingBagIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';

const navigation = [
  { name: 'My Profile', href: '/profile', icon: UserCircleIcon },
  { name: 'My Orders', href: '/profile/orders', icon: ShoppingBagIcon },
  { name: 'Settings', href: '/profile/settings', icon: Cog6ToothIcon },
];

function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

const ProfileLayout = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      <aside className="md:col-span-1">
        <div className="bg-white shadow-lg rounded-lg p-4">
          <nav className="space-y-1">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                end={item.href === '/profile'} // Use 'end' for the base profile link
                className={({ isActive }) =>
                  classNames(
                    'group flex items-center px-3 py-3 text-sm font-medium rounded-md',
                    isActive
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  )
                }
              >
                <item.icon
                  className={classNames(
                    'mr-3 flex-shrink-0 h-6 w-6',
                    'text-gray-500 group-hover:text-gray-600'
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
      <div className="md:col-span-3">
        <div className="bg-white shadow-lg rounded-lg p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default ProfileLayout;
