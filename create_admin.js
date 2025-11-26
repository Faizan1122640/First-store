// Simple script to create an admin user
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rkrdelgjbovslpyqydoy.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJrcmRlbGdqYm92c2xweXF5ZG95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5NTc5NjUsImV4cCI6MjA3ODUzMzk2NX0.IKrqvlRKt9OPGrlVee-WF_63Rg4nZissIDUgO8qiL7k'

const supabase = createClient(supabaseUrl, supabaseKey)

async function createAdmin() {
  try {
    // First, sign in as the admin user to get their ID
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: 'admin@test.com',
      password: 'Admin123!'
    })

    if (authError) {
      console.error('Auth error:', authError)
      return
    }

    console.log('Auth success:', authData)

    // Now add them to the admins table
    if (authData.user) {
      const { data: adminData, error: adminError } = await supabase
        .from('admins')
        .insert([
          { id: authData.user.id, role: 'admin' }
        ])

      if (adminError) {
        if (adminError.code === '23505') {
          console.log('Admin already exists in admins table - this is good!')
        } else {
          console.error('Admin table error:', adminError)
          return
        }
      } else {
        console.log('Admin created successfully:', adminData)
      }

      // Verify admin status
      const { data: checkData, error: checkError } = await supabase
        .from('admins')
        .select('*')
        .eq('id', authData.user.id)
        .single()

      if (checkError) {
        console.error('Check error:', checkError)
      } else {
        console.log('Admin verification:', checkData)
      }
    }

  } catch (error) {
    console.error('Error creating admin:', error)
  }
}

createAdmin()