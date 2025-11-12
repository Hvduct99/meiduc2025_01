import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

/**
 * A component to protect routes that require authentication.
 * @param {object} props
 * @param {object | null} props.user - The authenticated user object.
 * @param {string[] | null} props.allowedRoles - Optional array of roles that are allowed to access the route.
 * @param {string} props.redirectPath - The path to redirect to if the user is not authenticated or not authorized.
 */
const ProtectedRoute = ({ user, allowedRoles, redirectPath = '/login' }) => {
  if (!user) {
    return <Navigate to={redirectPath} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect if user role is not allowed
    // For example, a 'customer' trying to access an 'admin' route
    return <Navigate to="/" replace />; 
  }

  return <Outlet />;
};

export default ProtectedRoute;
