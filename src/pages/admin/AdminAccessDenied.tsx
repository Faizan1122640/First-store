import React from 'react';
import { Link } from 'react-router-dom';

const AdminAccessDenied: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-6 text-center">
        <h1 className="text-2xl font-semibold text-gray-900">Access denied</h1>
        <p className="text-gray-700">
          Your account is not an admin or the admin setup isn’t complete.
        </p>
        <div className="text-sm text-gray-600">
          Ensure you’re logged in with the admin email and that your `id` exists in `public.admins`.
        </div>
        <div className="flex items-center justify-center gap-3">
          <Link to="/admin/login" className="px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800">
            Go to Admin Login
          </Link>
          <Link to="/" className="px-4 py-2 rounded-md border border-gray-300 text-gray-800 hover:bg-gray-100">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminAccessDenied;