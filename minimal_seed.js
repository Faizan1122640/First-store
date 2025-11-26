import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function minimalSeed() {
  try {
    console.log('Creating minimal test product…')
    const { data: prod, error: prodErr } = await supabase
      .from('products')
      .insert({
        name: 'Elegant Summer Dress',
        slug: 'elegant-summer-dress',
        description: 'A beautiful and elegant summer dress perfect for any occasion.',
        price: 89.99,
        status: 'active'
      })
      .select('id')
      .maybeSingle()

    if (prodErr) {
      console.error('Product creation error:', prodErr)
      throw prodErr
    }

    console.log('✅ Product created successfully with ID:', prod?.id)
    console.log('Now checking the products page...')

  } catch (e) {
    console.error('❌ Minimal seed failed:', e.message)
    process.exit(1)
  }
}

minimalSeed()