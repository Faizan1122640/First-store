import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
// Try .env.local first, then fallback to .env
dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  console.error('Ensure they are present in .env.local or .env')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function simpleSeed() {
  try {
    console.log('Signing in as admin…')
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: 'admin@test.com',
      password: 'Admin123!'
    })
    if (signInError) {
      console.error('Auth error:', signInError.message)
      throw signInError
    }
    const user = signInData.user
    console.log('Authenticated as:', user?.email)
    console.log('Admin ID:', user?.id)

    console.log('Creating simple test product…')
    const { data: prod, error: prodErr } = await supabase
      .from('products')
      .insert({
        name: 'Elegant Summer Dress',
        slug: 'elegant-summer-dress',
        description: 'A beautiful and elegant summer dress perfect for any occasion. Made with premium fabric for maximum comfort.',
        price: 89.99,
        original_price: 129.99,
        status: 'active',
        category_id: null,
        featured: false,
        images: ['https://images.unsplash.com/photo-1572804013427-37d8980c8b15?w=800&auto=format&fit=crop'],
        brand: 'LUXE Fashion',
        quantity: 10,
        colors: ['Black'],
        sizes: ['S','M','L']
      })
      .select('id')
      .maybeSingle()

    if (prodErr) {
      console.error('Product creation error:', prodErr)
      throw prodErr
    }

    console.log('✅ Product created successfully with ID:', prod?.id)
    console.log('Product details:', {
      name: 'Elegant Summer Dress',
      price: '$89.99',
      category: 'Dresses',
      status: 'active'
    })

  } catch (e) {
    console.error('❌ Simple seed failed:', e.message)
    process.exit(1)
  }
}

simpleSeed()