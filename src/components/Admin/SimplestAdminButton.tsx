import React, { useState } from 'react';

const SimplestAdminButton: React.FC = () => {
  const [status, setStatus] = useState('');

  const makeAdmin = async () => {
    setStatus('Working...');
    
    try {
      // Get user ID from localStorage (where Supabase stores it)
      const authData = localStorage.getItem('supabase-auth-token');
      if (!authData) {
        setStatus('Not logged in');
        return;
      }
      
      const parsed = JSON.parse(authData);
      const userId = parsed.user?.id;
      
      if (!userId) {
        setStatus('No user ID found');
        return;
      }
      
      console.log('User ID found:', userId);
      
      // Create admin record using fetch API directly
      const response = await fetch('https://your-project.supabase.co/rest/v1/admins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'YOUR_ANON_KEY',
          'Authorization': `Bearer ${parsed.access_token}`,
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          id: userId,
          role: 'admin'
        })
      });
      
      if (response.ok) {
        setStatus('Success! You are now admin');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        const error = await response.text();
        setStatus(`Error: ${error}`);
      }
      
    } catch (error) {
      setStatus('Failed');
      console.error(error);
    }
  };

  return (
    <button
      onClick={makeAdmin}
      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded"
    >
      BECOME ADMIN
    </button>
  );
};

export default SimplestAdminButton;