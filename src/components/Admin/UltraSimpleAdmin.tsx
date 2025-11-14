import React from 'react';
import { useStore } from '../../store/useStore';

export default function UltraSimpleAdmin() {
  const { user } = useStore();
  
  const handleMakeAdmin = async () => {
    try {
      // Get current user from Zustand store
      if (!user) {
        alert('Please log in first');
        return;
      }

      const userId = user.id;
      
      if (!userId) {
        alert('Could not find user ID');
        return;
      }

      // Generate SQL commands
      const sqlCommands = `INSERT INTO public.admins (id, role, created_at, updated_at) 
VALUES ('${userId}', 'admin', NOW(), NOW()) 
ON CONFLICT (id) DO UPDATE SET 
  role = 'admin',
  updated_at = NOW();`;

      // Copy to clipboard
      await navigator.clipboard.writeText(sqlCommands);
      
      alert(`SQL commands copied to clipboard!\n\nGo to your Supabase dashboard:\n1. Open SQL Editor\n2. Paste and run the commands\n3. Refresh this page\n\nCommands:\n${sqlCommands}`);
      
    } catch (error) {
      alert('Error: ' + (error as Error).message);
    }
  };

  return (
    <button
      onClick={handleMakeAdmin}
      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
    >
      Get Admin SQL Commands
    </button>
  );
}