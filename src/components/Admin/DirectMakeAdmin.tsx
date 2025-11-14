import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { getSupabase } from '../../lib/supabase';

interface DirectMakeAdminProps {
  userId: string;
  className?: string;
}

const DirectMakeAdmin: React.FC<DirectMakeAdminProps> = ({ userId, className = "" }) => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>('');

  const makeAdminDirect = async () => {
    console.log('🚀 DIRECT ADMIN CREATION STARTED');
    console.log('User ID:', userId);
    setLoading(true);
    setStatus('Starting...');
    
    try {
      const supabase = getSupabase();
      
      // Step 1: Check if user exists in auth
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        setStatus('Not authenticated');
        console.log('❌ Auth failed:', authError);
        return;
      }
      console.log('✅ User authenticated:', user.id);
      
      // Step 2: Try to insert admin record directly
      setStatus('Creating admin...');
      const { data, error: insertError } = await supabase
        .from('admins')
        .insert([{ 
          id: userId, 
          role: 'admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single();
      
      console.log('📊 Insert result:', { data, insertError });
      
      if (insertError) {
        console.log('❌ Insert failed:', insertError);
        
        // Check if it's because user is already admin
        if (insertError.code === '23505') { // Unique violation
          setStatus('Already admin');
          console.log('ℹ️ User is already admin');
        } else {
          setStatus(`Error: ${insertError.message}`);
        }
      } else {
        console.log('✅ Admin created successfully!', data);
        setStatus('Success! Admin created');
        
        // Wait a moment then reload
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
      
    } catch (error) {
      console.log('💥 Catastrophic error:', error);
      setStatus('Catastrophic error occurred');
    } finally {
      console.log('🏁 FINISHED - Resetting loading state');
      setLoading(false);
    }
  };

  return (
    <div className="mb-4">
      <button
        onClick={makeAdminDirect}
        disabled={loading}
        className={`w-full inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 ${className}`}
      >
        <Shield className="h-4 w-4 mr-2" />
        {loading ? 'Processing...' : 'BECOME ADMIN (DIRECT)'}
      </button>
      
      {status && (
        <div className="mt-2 text-xs text-center text-gray-600">
          Status: {status}
        </div>
      )}
      
      <div className="mt-2 text-xs text-gray-500 text-center">
        Check console (F12) for detailed logs
      </div>
    </div>
  );
};

export default DirectMakeAdmin;