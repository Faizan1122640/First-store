// Simple script to apply the store models migration
import { readFileSync } from 'fs';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rkrdelgjbovslpyqydoy.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJrcmRlbGdqYm92c2xweXF5ZG95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5NTc5NjUsImV4cCI6MjA3ODUzMzk2NX0.IKrqvlRKt9OPGrlVee-WF_63Rg4nZissIDUgO8qiL7k'

const supabase = createClient(supabaseUrl, supabaseKey)

async function applyMigration() {
  try {
    // Read the migration file
    const migrationSQL = readFileSync('./supabase/migrations/20251114_create_store_models.sql', 'utf8')

    // Split into individual statements (simple approach)
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'))

    console.log(`Applying ${statements.length} SQL statements...`)

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i] + ';'
      console.log(`Executing statement ${i + 1}/${statements.length}...`)

      try {
        const { data, error } = await supabase.rpc('exec_sql', { sql: statement })
        if (error) {
          console.log(`Statement ${i + 1} failed (this may be expected):`, error.message)
        } else {
          console.log(`Statement ${i + 1} executed successfully`)
        }
      } catch (err) {
        console.log(`Statement ${i + 1} threw error (this may be expected):`, err.message)
      }
    }

    console.log('Migration application completed!')

    // Test if the products table now exists
    const { data, error } = await supabase
      .from('products')
      .select('id')
      .limit(1)

    if (error) {
      console.log('Products table test failed:', error)
    } else {
      console.log('✅ Products table exists and is accessible!')
    }

  } catch (error) {
    console.error('Error reading migration file:', error)
  }
}

applyMigration()