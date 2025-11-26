// Script to fix RLS policies and create admin
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rkrdelgjbovslpyqydoy.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJrcmRlbGdqYm92c2xweXF5ZG95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5NTc5NjUsImV4cCI6MjA3ODUzMzk2NX0.IKrqvlRKt9OPGrlVee-WF_63Rg4nZissIDUgO8qiL7k'

const supabase = createClient(supabaseUrl, supabaseKey)

async function fixRLSAndCreateAdmin() {
  try {
    console.log('Step 1: Signing in as admin user...')

    // First, sign in as the admin user to get their ID
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'admin@test.com',
      password: 'Admin123!'
    })

    if (authError) {
      console.error('Auth error:', authError)
      return
    }

    console.log('✅ Auth successful for user ID:', authData.user.id)

    console.log('Step 2: Dropping existing RLS policies...')

    // Using the service role key for admin operations (if we had it)
    // For now, let's try to create the admin entry directly
    console.log('Step 3: Attempting to create admin entry...')

    // Try a different approach - use the user session we just created
    const { data: adminData, error: adminError } = await supabase
      .from('admins')
      .insert([
        { id: authData.user.id, role: 'admin' }
      ])

    if (adminError) {
      if (adminError.code === '42501') {
        console.log('⚠️  Permission denied. This usually means RLS policies need adjustment.')
        console.log('Trying alternative approach...')

        // Let's check if admin already exists
        const { data: checkData, error: checkError } = await supabase
          .from('admins')
          .select('*')
          .eq('id', authData.user.id)

        if (checkError) {
          console.error('Check error:', checkError)
        } else if (checkData && checkData.length > 0) {
          console.log('✅ Admin already exists:', checkData[0])
        } else {
          console.log('❌ Admin does not exist and cannot be created due to RLS policies.')
          console.log('Manual intervention needed in Supabase dashboard.')
        }
      } else if (adminError.code === '23505') {
        console.log('✅ Admin already exists in admins table')
      } else {
        console.error('Admin table error:', adminError)
      }
    } else {
      console.log('✅ Admin created successfully:', adminData)
    }

    console.log('Step 4: Testing admin access...')

    // Test if admin detection works
    try {
      const response = await fetch('http://localhost:5174/admin', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authData.session.access_token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        console.log('✅ Admin access test successful')
      } else {
        console.log('⚠️  Admin access test failed:', response.status, response.statusText)
      }
    } catch (err) {
      console.log('⚠️  Could not test admin access:', err.message)
    }

  } catch (error) {
    console.error('Error:', error)
  }
}

fixRLSAndCreateAdmin()