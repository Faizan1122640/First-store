import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { getSupabase } from '../../lib/supabase';
import { notify } from '../Notification';

interface MakeAdminButtonProps {
  userId: string;
  className?: string;
  onAdminCreated?: () => void;
}

const MakeAdminButton: React.FC<MakeAdminButtonProps> = ({ userId, className = "", onAdminCreated }) => {
  const [loading, setLoading] = useState(false);

  const makeAdmin = async () => {
    console.log('MakeAdminButton: Starting admin creation process for user:', userId);
    setLoading(true);
    
    // Add a timeout failsafe to prevent permanent loading state
    const timeoutId = setTimeout(() => {
      console.error('MakeAdminButton: Operation timed out after 30 seconds');
      setLoading(false);
      notify.error('Operation timed out. Please try again.');
    }, 30000);
    
    try {
      const supabase = getSupabase();
      
      // Check if user is authenticated
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.error('MakeAdminButton: No authenticated user found');
        notify.error('You must be logged in to become an admin');
      } else {
        console.log('MakeAdminButton: Checking if user is already admin...');
        
        // Check if user is already admin
        const { data: existingAdmin, error: checkError } = await supabase
          .from('admins')
          .select('id')
          .eq('id', userId)
          .single();

        console.log('MakeAdminButton: Admin check result:', { existingAdmin, checkError });

        if (checkError && checkError.code !== 'PGRST116') {
          console.error('MakeAdminButton: Error checking admin status:', checkError);
          notify.error('Error checking admin status');
        } else if (existingAdmin) {
          console.log('MakeAdminButton: User is already an admin');
          notify.info('User is already an admin');
        } else {
          console.log('MakeAdminButton: Creating admin record...');
          
          // Make user admin
          const { error } = await supabase
            .from('admins')
            .insert([{ id: userId, role: 'admin' }]);

          console.log('MakeAdminButton: Admin creation result:', { error });

          if (error) {
            console.error('MakeAdminButton: Error making user admin:', error);
            console.error('MakeAdminButton: Full error details:', JSON.stringify(error, null, 2));
            notify.error(`Failed to make user admin: ${error.message}`);
          } else {
            console.log('MakeAdminButton: Admin created successfully!');
            notify.success('User promoted to admin successfully!');
            // Call callback if provided
            if (onAdminCreated) {
              onAdminCreated();
            }
            // Reload page to reflect changes
            setTimeout(() => window.location.reload(), 1500);
          }
        }
      }
    } catch (error) {
      console.error('MakeAdminButton: Unexpected error:', error);
      notify.error('Unexpected error making user admin');
    } finally {
      // Clear the timeout
      clearTimeout(timeoutId);
      // Always reset loading state - this is guaranteed to run
      console.log('MakeAdminButton: Resetting loading state');
      setLoading(false);
    }
  };

  return (
    <button
      onClick={makeAdmin}
      disabled={loading}
      className={`inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 disabled:opacity-50 ${className}`}
      title="Make this user an admin"
    >
      <Shield className="h-4 w-4 mr-1.5" />
      {loading ? 'Processing...' : 'Make Admin'}
    </button>
  );
};

export default MakeAdminButton;