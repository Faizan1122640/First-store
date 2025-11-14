import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Construction } from 'lucide-react';

const ComingSoonPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100">
          <Construction className="h-6 w-6 text-yellow-600" />
        </div>
        <h2 className="mt-4 text-3xl font-light text-gray-900">Coming Soon</h2>
        <p className="mt-2 text-sm text-gray-600">
          This feature is currently under development. We're working hard to bring it to you soon!
        </p>
        <div className="mt-6 flex items-center justify-center text-sm text-gray-500">
          <Clock className="h-4 w-4 mr-1" />
          <span>Estimated arrival: Soon</span>
        </div>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gray-900 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonPage;