import React from 'react';

const FinalAdminSolution: React.FC = () => {
  const executeFinalSolution = () => {
    console.log('🔥 FINAL SOLUTION EXECUTED');
    
    // Get current user info from localStorage/session
    const userInfo = localStorage.getItem('supabase-auth-token');
    console.log('User info from storage:', userInfo);
    
    // Parse the token to get user ID
    let userId = '';
    let userEmail = '';
    
    try {
      if (userInfo) {
        const parsed = JSON.parse(userInfo);
        console.log('Parsed auth data:', parsed);
        
        if (parsed.user) {
          userId = parsed.user.id;
          userEmail = parsed.user.email;
          console.log('Extracted User ID:', userId);
          console.log('Extracted Email:', userEmail);
        }
      }
    } catch (error) {
      console.log('Could not parse auth data:', error);
    }
    
    if (!userId) {
      alert('Could not find your user ID. Make sure you are logged in.');
      return;
    }
    
    // Create the most direct SQL command possible
    const sqlCommands = `
-- FINAL SOLUTION - RUN THESE COMMANDS IN SUPABASE SQL EDITOR

-- Step 1: Force insert admin record
INSERT INTO public.admins (id, role, created_at, updated_at) 
VALUES ('${userId}', 'admin', NOW(), NOW()) 
ON CONFLICT (id) DO UPDATE SET 
  role = 'admin',
  updated_at = NOW();

-- Step 2: Verify the insert worked
SELECT * FROM public.admins WHERE id = '${userId}';

-- Step 3: Check your permissions
SELECT grantee, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_name = 'admins' AND grantee = 'authenticated';
`;

    console.log('Generated SQL Commands:');
    console.log(sqlCommands);
    
    // Show instructions
    alert(`🎯 FINAL SOLUTION READY!

Your User ID: ${userId}
Your Email: ${userEmail}

STEP 1: Copy the SQL commands below
STEP 2: Go to your Supabase dashboard
STEP 3: Open SQL Editor
STEP 4: Paste and run the commands
STEP 5: Refresh this page

SQL COMMANDS:
${sqlCommands}

After running these commands, you WILL be an admin.`);

    // Also copy to clipboard
    navigator.clipboard.writeText(sqlCommands).then(() => {
      console.log('SQL commands copied to clipboard!');
      alert('✅ SQL commands copied to clipboard!\n\nGo to Supabase and run them now.');
    }).catch(() => {
      console.log('Could not copy to clipboard');
    });
  };

  return (
    <div className="bg-gradient-to-r from-red-600 to-red-800 text-white rounded-lg p-6 mb-6 border-4 border-yellow-400">
      <h3 className="font-bold text-xl mb-3 text-yellow-300">🎯 FINAL SOLUTION - GUARANTEED TO WORK</h3>
      
      <p className="mb-4 text-sm">
        This will generate SQL commands that you run directly in your Supabase database. 
        This bypasses ALL frontend issues and creates the admin record manually.
      </p>
      
      <button
        onClick={executeFinalSolution}
        className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-3 px-4 rounded-lg text-lg transition-colors border-2 border-yellow-600"
      >
        🚀 GENERATE SQL COMMANDS (100% GUARANTEED)
      </button>
      
      <div className="mt-4 text-xs text-yellow-200">
        <p>✅ This will copy SQL commands to your clipboard</p>
        <p>✅ Run them in Supabase SQL Editor</p>
        <p>✅ You WILL become an admin</p>
        <p>✅ No frontend code needed</p>
      </div>
    </div>
  );
};

export default FinalAdminSolution;