import React, { useState, useEffect } from 'react';
import { getSupabase } from '../lib/supabase';
import { Shield, User, AlertCircle } from 'lucide-react';

const AdminAccessHelper: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    checkCurrentUser();
  }, []);

  const checkCurrentUser = async () => {
    try {
      const supabase = getSupabase();
      
      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Auth check timeout')), 5000)
      );
      
      const authPromise = supabase.auth.getUser();
      
      const { data: { user } } = await Promise.race([authPromise, timeoutPromise]) as any;
      
      if (user) {
        setCurrentUser(user);
        
        // Check if user is admin
        const { data: adminData } = await supabase
          .from('admins')
          .select('id, role')
          .eq('id', user.id)
          .single();
          
        setIsAdmin(!!adminData);
        setStatus(adminData ? `You are ${adminData.role}` : 'Not an admin yet');
      } else {
        setStatus('Not logged in');
      }
    } catch (error) {
      console.error('Error checking user:', error);
      if (error instanceof Error && error.message === 'Auth check timeout') {
        setStatus('Connection timeout - please refresh the page');
      } else {
        setStatus('Error checking status');
      }
    } finally {
      setLoading(false);
    }
  };

  const makeFirstUserAdmin = async () => {
    if (!currentUser) {
      setStatus('No user logged in');
      return;
    }

    try {
      setStatus('Making you admin...');
      const supabase = getSupabase();
      
      // Try to insert admin record
      const { error } = await supabase
        .from('admins')
        .insert([{ 
          id: currentUser.id, 
          role: 'super_admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        if (error.code === '23505') { // Unique violation - user might already be admin
          setStatus('You are already an admin!');
          setIsAdmin(true);
        } else {
          setStatus(`Error: ${error.message}`);
        }
      } else {
        setStatus('Success! You are now an admin.');
        setIsAdmin(true);
        // Redirect to admin panel after a short delay
        setTimeout(() => {
          window.location.href = '/admin';
        }, 1500);
      }
    } catch (error) {
      setStatus('Failed to make admin');
      console.error(error);
    }
  };

  const redirectToAdmin = () => {
    window.location.href = '/admin';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking your access...</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Stuck? Click here to refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <Shield className="h-16 w-16 text-gray-900 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Access</h1>
          <p className="text-gray-600">Manage your store with powerful admin tools</p>
        </div>

        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <User className="h-5 w-5 text-gray-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {currentUser ? currentUser.email : 'Not logged in'}
                </p>
                <p className="text-xs text-gray-500">{status}</p>
              </div>
            </div>
          </div>

          {currentUser && (
            <div className="space-y-3">
              {!isAdmin ? (
                <button
                  onClick={makeFirstUserAdmin}
                  className="w-full bg-gray-900 text-white py-3 px-4 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center space-x-2"
                >
                  <Shield className="h-5 w-5" />
                  <span>Make Me Admin</span>
                </button>
              ) : (
                <button
                  onClick={redirectToAdmin}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Shield className="h-5 w-5" />
                  <span>Go to Admin Panel</span>
                </button>
              )}
            </div>
          )}

          {!currentUser && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">Login Required</p>
                  <p className="text-xs text-yellow-700 mt-1">
                    Please log in to your account first, then you can access admin features.
                  </p>
                </div>
              </div>
              <div className="flex space-x-2 mt-3">
                <button
                  onClick={() => window.location.href = '/login'}
                  className="flex-1 bg-yellow-600 text-white py-2 px-4 rounded hover:bg-yellow-700 transition-colors text-sm"
                >
                  Go to Login
                </button>
                <button
                  onClick={checkCurrentUser}
                  className="px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50 transition-colors"
                >
                  Retry
                </button>
              </div>
            </div>
          )}

          {(status.includes('Error') || status.includes('timeout')) && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-800">Connection Issue</p>
                  <p className="text-xs text-red-700 mt-1">{status}</p>
                </div>
              </div>
              <div className="flex space-x-2 mt-3">
                <button
                  onClick={checkCurrentUser}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition-colors text-sm"
                >
                  Try Again
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50 transition-colors"
                >
                  Refresh Page
                </button>
              </div>
            </div>
          )}

          <div className="text-xs text-gray-500 text-center pt-4 border-t border-gray-200">
            <p>First user automatically becomes super admin</p>
            <p>Contact support if you need assistance</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAccessHelper;