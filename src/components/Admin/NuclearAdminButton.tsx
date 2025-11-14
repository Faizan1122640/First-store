import React from 'react';

const NuclearAdminButton: React.FC = () => {
  const forceAdmin = () => {
    console.log('💣 NUCLEAR OPTION ACTIVATED');
    console.log('Current user ID needed...');
    
    // Get user ID from current page
    const userId = prompt('Enter your user ID (check console for current user ID):');
    
    if (!userId) {
      console.log('❌ No user ID provided');
      return;
    }
    
    console.log('🚀 Forcing admin creation for user:', userId);
    
    // Create a direct SQL command
    const sqlCommand = `
-- Force create admin record
INSERT INTO public.admins (id, role, created_at, updated_at) 
VALUES ('${userId}', 'admin', NOW(), NOW()) 
ON CONFLICT (id) DO UPDATE SET 
  role = 'admin',
  updated_at = NOW();

-- Verify the record
SELECT * FROM public.admins WHERE id = '${userId}';
`;
    
    console.log('📋 Run this SQL command in your Supabase dashboard:');
    console.log(sqlCommand);
    
    alert(`Copy and run this SQL command in your Supabase SQL editor:\n\n${sqlCommand}\n\n1. Go to your Supabase dashboard\n2. Open SQL Editor\n3. Paste and run this command\n4. Refresh this page`);
  };

  return (
    <div className="bg-black border-2 border-red-500 rounded-lg p-4 mb-4">
      <h3 className="font-bold text-red-500 mb-2">☢️ NUCLEAR ADMIN OPTION</h3>
      <p className="text-yellow-400 text-sm mb-3">
        If absolutely nothing works, this will force-create an admin record directly in the database.
      </p>
      <button
        onClick={forceAdmin}
        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded border-2 border-red-400"
      >
        ☢️ FORCE CREATE ADMIN (NUCLEAR)
      </button>
    </div>
  );
};

export default NuclearAdminButton;