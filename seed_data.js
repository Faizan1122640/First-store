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

async function seed() {
  try {
    console.log('Seeding sample categories…')
    await supabase.from('categories').upsert([
      { id: '00000000-0000-0000-0000-000000000001', name: 'Tops', slug: 'tops' },
      { id: '00000000-0000-0000-0000-000000000002', name: 'Dresses', slug: 'dresses' },
    ])

  console.log('Seeding sample products…')
  const { data: prod, error: prodErr } = await supabase
    .from('products')
    .upsert({
      name: 'Admin Test Product',
      slug: 'admin-test-product',
      description: 'Seeded product for verification',
      price: 49.99,
      original_price: 79.99,
      status: 'active',
      quantity: 10,
      images: ['https://via.placeholder.com/400x600?text=Admin+Test'],
      colors: ['Black', 'White'],
      sizes: ['S', 'M', 'L'],
      featured: false,
    }, { onConflict: 'slug' })
    .select('id')
    .maybeSingle()
  if (prodErr) throw prodErr

  console.log('Seeding earbuds product…')
  const { data: earbuds, error: earbudsErr } = await supabase
    .from('products')
    .upsert({
      name: 'Earbuds Black',
      slug: 'earbuds-black',
      description: 'Black earbuds',
      price: 10.0,
      original_price: null,
      status: 'active',
      quantity: 100,
      images: ['https://via.placeholder.com/400x400?text=Black+Earbuds'],
      colors: ['Black'],
      sizes: [],
      featured: false,
      brand: 'Accessories'
    }, { onConflict: 'slug' })
    .select('id')
    .maybeSingle()
  if (earbudsErr) throw earbudsErr

    console.log('Seeding sample order…')
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .upsert({
        order_number: 'ORD-TEST-001',
        customer_email: 'customer@example.com',
        customer_name: 'Test Customer',
        shipping_address: {
          street: '123 St', city: 'NY', state: 'NY', zip: '10001', country: 'US'
        },
        payment_method: 'card',
        subtotal: 49.99,
        total: 49.99,
        status: 'pending',
        payment_status: 'paid'
      }, { onConflict: 'order_number' })
      .select('id')
      .maybeSingle()
    if (orderErr) throw orderErr

    console.log('Seeding sample order item…')
    if (order?.id && prod?.id) {
      const { error: itemErr } = await supabase
        .from('order_items')
        .upsert({
          order_id: order.id,
          product_id: prod.id,
          product_name: 'Admin Test Product',
          quantity: 1,
          unit_price: 49.99,
          total_price: 49.99
        })
      if (itemErr) throw itemErr
    }

    console.log('✅ Seed complete')
  } catch (e) {
    console.error('❌ Seed failed:', e.message)
    console.error('If the error mentions relation not found, apply migrations in Supabase SQL.')
    process.exit(1)
  }
}

seed()
