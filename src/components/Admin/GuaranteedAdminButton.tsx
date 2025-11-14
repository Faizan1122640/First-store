import React, { useState, useEffect } from 'react';
import { getSupabase } from '../../lib/supabase';

const GuaranteedAdminButton: React.FC = () => {
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  useEffect(() => {
    getCurrentUser();
  }, []);

  const getCurrentUser = async () => {
    try {
      const supabase = getSupabase();
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error) {
        console.log('Auth error:', error);
        setStatus('Auth error');
        return;
      }
      
      if (user) {
        console.log('Current user found:', user.id);
        console.log('User email:', user.email);
        setCurrentUserId(user.id);
        
        // Check if already admin
        const { data: adminData } = await supabase
          .from('admins')
          .select('id')
          .eq('id', user.id)
          .single();
        
        setIsAdmin(!!adminData);
        console.log('Is admin:', !!adminData);
      } else {
        setStatus('No user logged in');
      }
    } catch (error) {
      console.log('Error getting user:', error);
      setStatus('Error getting user');
    }
  };

  const becomeAdmin = async () => {
    if (!currentUserId) {
      alert('No user ID found. Make sure you are logged in.');
      return;
    }

    setLoading(true);
    setStatus('Working...');

    try {
      console.log('🚀 BECOMING ADMIN...');
      console.log('User ID:', currentUserId);
      
      const supabase = getSupabase();
      
      // Method 1: Try direct insert
      console.log('Attempting direct insert...');
      const { error: insertError } = await supabase
        .from('admins')
        .insert([{ 
          id: currentUserId, 
          role: 'admin' 
        }]);

      if (insertError) {
        console.log('Insert failed:', insertError);
        
        if (insertError.code === '23505') {
          setStatus('✅ Already admin!');
          setIsAdmin(true);
          alert('You are already an admin!');
        } else {
          setStatus(`Error: ${insertError.message}`);
          
          // Method 2: Try with different approach
          console.log('Trying alternative method...');
          
          // Check if we can at least select from the table
          const { data: testData, error: testError } = await supabase
            .from('admins')
            .select('*')
            .limit(1);
          
          console.log('Test select result:', { testData, testError });
          
          if (testError) {
            setStatus(`Database error: ${testError.message}`);
            alert(`Database error: ${testError.message}\n\nThis means there's a permission issue.`);
          } else {
            setStatus('Unknown error occurred');
            alert('Unknown error. Check console for details.');
          }
        }
      } else {
        console.log('✅ SUCCESS! Admin created!');
        setStatus('✅ Admin created successfully!');
        setIsAdmin(true);
        alert('SUCCESS! You are now an admin! Page will reload...');
        
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
      
    } catch (error) {
      console.log('💥 Catastrophic error:', error);
      setStatus('Catastrophic error');
      alert('Catastrophic error occurred. Check console.');
    } finally {
      setLoading(false);
      console.log('🏁 Process completed');
    }
  };

  return (
    <div className="bg-green-50 border border-green-500 rounded-lg p-6 mb-6">
      <h3 className="font-bold text-green-800 mb-3 text-lg">🎯 GUARANTEED ADMIN BUTTON</h3>
      
      <div className="mb-4">
        <p className="text-sm text-green-700 mb-1">User ID: {currentUserId || 'Loading...'}</p>
        <p className="text-sm text-green-700 mb-1">Status: {status || 'Ready'}</p>
        <p className="text-sm text-green-700">Admin: {isAdmin ? '✅ YES' : '❌ NO'}</p>
      </div>

      <button
        onClick={becomeAdmin}
        disabled={loading || isAdmin}
        className={`w-full py-3 px-4 rounded-lg font-bold text-lg transition-all ${
          loading 
            ? 'bg-yellow-400 text-yellow-800 cursor-not-allowed' 
            : isAdmin 
              ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl'
        }`}
      >
        {loading ? '🔄 PROCESSING...' : isAdmin ? '✅ ALREADY ADMIN' : '🚀 BECOME ADMIN NOW'}
      </button>

      <div className="mt-4 text-xs text-green-600">
        <p>💡 Check browser console (F12) for detailed logs</p>
        <p>💡 This button will show you exactly what's happening</p>
        <p>💡 If it fails, you'll know exactly why</p>
      </div>
    </div>
  );
};

export default GuaranteedAdminButton;