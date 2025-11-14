import React, { useState } from 'react';
import { getSupabase } from '../../lib/supabase';

const ManualAdminCreator: React.FC = () => {
  const [status, setStatus] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const createAdminManually = async () => {
    setLoading(true);
    setStatus('Starting manual admin creation...');
    
    try {
      const supabase = getSupabase();
      
      // Get current user
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        setStatus('❌ Not authenticated');
        console.log('Auth error:', authError);
        return;
      }
      
      console.log('Current user:', user);
      console.log('User ID:', user.id);
      console.log('User email:', user.email);
      
      setStatus('Creating admin record...');
      
      // Try to insert admin record with error handling
      const { data, error } = await supabase
        .from('admins')
        .insert([{ 
          id: user.id, 
          role: 'admin',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select();
      
      console.log('Insert result:', { data, error });
      
      if (error) {
        console.error('Insert error details:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
        console.error('Error hint:', error.hint);
        
        if (error.code === '23505') {
          setStatus('ℹ️ Already admin - checking current status...');
          
          // Check if already admin
          const { data: existingAdmin, error: checkError } = await supabase
            .from('admins')
            .select('*')
            .eq('id', user.id)
            .single();
          
          console.log('Existing admin check:', { existingAdmin, checkError });
          
          if (existingAdmin) {
            setStatus('✅ Already admin! Role: ' + existingAdmin.role);
          } else {
            setStatus('❌ Error checking admin status');
          }
        } else {
          setStatus(`❌ Error: ${error.message}`);
        }
      } else {
        console.log('✅ Admin created successfully!', data);
        setStatus('✅ Admin created! Reloading...');
        
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
      
    } catch (error) {
      console.error('💥 Catastrophic error:', error);
      setStatus('💥 Catastrophic error occurred');
    } finally {
      setLoading(false);
      console.log('🏁 Manual admin creation completed');
    }
  };

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
      <h3 className="font-bold text-red-800 mb-2">🚨 EMERGENCY ADMIN CREATOR</h3>
      <p className="text-sm text-red-600 mb-3">
        This will force-create an admin record. Check console (F12) for detailed logs.
      </p>
      
      <button
        onClick={createAdminManually}
        disabled={loading}
        className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold py-2 px-4 rounded transition-colors"
      >
        {loading ? '🔥 PROCESSING...' : '🚀 FORCE CREATE ADMIN'}
      </button>
      
      {status && (
        <div className="mt-3 p-2 bg-white rounded border text-sm font-mono">
          Status: {status}
        </div>
      )}
    </div>
  );
};

export default ManualAdminCreator;