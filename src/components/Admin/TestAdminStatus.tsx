import React, { useEffect, useState } from 'react';
import { getSupabase } from '../../lib/supabase';
import { notify } from '../Notification';

const TestAdminStatus: React.FC = () => {
  const [adminStatus, setAdminStatus] = useState<string>('checking');
  const [userId, setUserId] = useState<string>('');

  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const supabase = getSupabase();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          setAdminStatus('not_logged_in');
          return;
        }

        setUserId(user.id);
        console.log('TestAdminStatus: Current user ID:', user.id);

        // Check if user is admin
        const { data: adminData, error } = await supabase
          .from('admins')
          .select('id, role')
          .eq('id', user.id)
          .single();

        console.log('TestAdminStatus: Admin check result:', { adminData, error });

        if (error && error.code !== 'PGRST116') {
          setAdminStatus('error');
          console.error('TestAdminStatus: Error checking admin status:', error);
        } else if (adminData) {
          setAdminStatus(`admin_${adminData.role}`);
        } else {
          setAdminStatus('not_admin');
        }
      } catch (error) {
        setAdminStatus('error');
        console.error('TestAdminStatus: Unexpected error:', error);
      }
    };

    checkAdminStatus();
  }, []);

  const testMakeAdmin = async () => {
    try {
      const supabase = getSupabase();
      console.log('TestAdminStatus: Testing admin creation for user:', userId);
      
      const { error } = await supabase
        .from('admins')
        .insert([{ id: userId, role: 'admin' }]);

      console.log('TestAdminStatus: Admin creation result:', { error });
      
      if (error) {
        notify.error(`Admin creation failed: ${error.message}`);
      } else {
        notify.success('Admin created successfully!');
        setAdminStatus('admin_admin');
      }
    } catch (error) {
      console.error('TestAdminStatus: Error creating admin:', error);
      notify.error('Error creating admin');
    }
  };

  const getStatusMessage = () => {
    switch (adminStatus) {
      case 'checking':
        return 'Checking admin status...';
      case 'not_logged_in':
        return 'Not logged in';
      case 'not_admin':
        return 'Not an admin (ready to become one)';
      case 'admin_admin':
        return 'Admin user';
      case 'admin_super_admin':
        return 'Super admin user';
      case 'error':
        return 'Error checking status';
      default:
        return 'Unknown status';
    }
  };

  return (
    <div className="p-4 bg-gray-100 rounded-lg mb-4">
      <h3 className="font-bold mb-2">Admin Status Test</h3>
      <p className="mb-2">Status: {getStatusMessage()}</p>
      <p className="text-sm text-gray-600 mb-2">User ID: {userId || 'None'}</p>
      
      {adminStatus === 'not_admin' && (
        <button
          onClick={testMakeAdmin}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Test Make Admin
        </button>
      )}
      
      <div className="mt-4 text-xs text-gray-500">
        <p>Check browser console for detailed logs</p>
      </div>
    </div>
  );
};

export default TestAdminStatus;