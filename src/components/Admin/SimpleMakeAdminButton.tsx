import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { getSupabase } from '../../lib/supabase';
import { notify } from '../Notification';

interface SimpleMakeAdminButtonProps {
  userId: string;
  className?: string;
  onSuccess?: () => void;
}

const SimpleMakeAdminButton: React.FC<SimpleMakeAdminButtonProps> = ({ userId, className = "", onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const makeAdminSimple = async () => {
    console.log('SimpleMakeAdminButton: Starting simple admin creation');
    setLoading(true);
    
    try {
      const supabase = getSupabase();
      
      // Simple approach - just try to insert
      const { error } = await supabase
        .from('admins')
        .insert([{ id: userId, role: 'admin' }])
        .select()
        .single();

      if (error) {
        console.error('SimpleMakeAdminButton: Error:', error);
        
        // Check if user is already admin
        if (error.code === '23505') { // Unique violation
          notify.info('You are already an admin!');
        } else {
          notify.error(`Failed: ${error.message}`);
        }
      } else {
        notify.success('Successfully became admin!');
        if (onSuccess) {
          onSuccess();
        }
        setTimeout(() => window.location.reload(), 1000);
      }
    } catch (error) {
      console.error('SimpleMakeAdminButton: Unexpected error:', error);
      notify.error('Unexpected error occurred');
    } finally {
      console.log('SimpleMakeAdminButton: Finished - resetting loading state');
      setLoading(false);
    }
  };

  return (
    <button
      onClick={makeAdminSimple}
      disabled={loading}
      className={`inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 disabled:opacity-50 ${className}`}
      title="Make this user an admin"
    >
      <Shield className="h-4 w-4 mr-1.5" />
      {loading ? 'Processing...' : 'Make Admin (Simple)'}
    </button>
  );
};

export default SimpleMakeAdminButton;