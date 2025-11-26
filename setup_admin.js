import { createClient } from '@supabase/supabase-js';
// Using process.env directly; ensure environment variables are set

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  console.log('Please create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function setupAdmin() {
  try {
    console.log('🔧 Setting up admin authentication...');

    // Step 1: Create or sign in the admin user
    console.log('📝 Creating admin user...');

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: 'admin@test.com',
      password: 'Admin123!'
    });

    let adminUser;

    if (signInError && signInError.message.includes('Invalid login credentials')) {
      // User doesn't exist, create it
      console.log('👤 Admin user not found, creating new admin user...');
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: 'admin@test.com',
        password: 'Admin123!',
        options: {
          data: {
            name: 'Admin User',
            role: 'admin'
          }
        }
      });

      if (signUpError) {
        console.error('❌ Error creating admin user:', signUpError);
        throw signUpError;
      }

      adminUser = signUpData.user;
      console.log('✅ Admin user created successfully');

      // Sign in with the new user
      const { data: newSignInData, error: newSignInError } = await supabase.auth.signInWithPassword({
        email: 'admin@test.com',
        password: 'Admin123!'
      });

      if (newSignInError) {
        console.error('❌ Error signing in new admin user:', newSignInError);
        throw newSignInError;
      }

      adminUser = newSignInData.user;
    } else if (signInError) {
      console.error('❌ Error signing in admin user:', signInError);
      throw signInError;
    } else {
      adminUser = signInData.user;
      console.log('✅ Admin user signed in successfully');
    }

    // Step 2: Add the user to the admins table
    console.log('🔐 Adding user to admins table...');

    const { data: adminData, error: adminError } = await supabase
      .from('admins')
      .upsert({
        id: adminUser.id,
        role: 'admin',
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'id',
        ignoreDuplicates: false
      })
      .select()
      .single();

    if (adminError) {
      console.error('❌ Error adding admin to admins table:', adminError);
      throw adminError;
    }

    console.log('✅ Admin access configured successfully');
    console.log(`📧 Admin email: admin@test.com`);
    console.log(`🔑 Admin password: Admin123!`);
    console.log(`🆔 Admin ID: ${adminUser.id}`);

    console.log('\n🎉 Admin setup complete! You can now:');
    console.log('1. Go to http://localhost:5174/admin/login');
    console.log('2. Login with admin@test.com / Admin123!');
    console.log('3. Access the full admin panel');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

// Run the setup
setupAdmin();
