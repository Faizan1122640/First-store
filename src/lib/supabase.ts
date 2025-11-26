import { createClient, type User as SupabaseUser, type SupabaseClient } from '@supabase/supabase-js'
import type { User as AppUser } from '../types'

let client: SupabaseClient | null = null

export function hasSupabaseEnv(): boolean {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)
}

export function getSupabase(): SupabaseClient {
  if (!hasSupabaseEnv()) {
    throw new Error('Supabase environment variables are not configured')
  }
  if (!client) {
    client = createClient(
      import.meta.env.VITE_SUPABASE_URL as string,
      import.meta.env.VITE_SUPABASE_ANON_KEY as string
    )
  }
  return client
}

export function toAppUser(u: SupabaseUser): AppUser {
  return {
    id: u.id,
    email: u.email ?? '',
    name:
      (u.user_metadata && (u.user_metadata.name || u.user_metadata.full_name)) ||
      u.email ||
      'User',
    avatar:
      (u.user_metadata && (u.user_metadata.avatar_url || u.user_metadata.avatar)) ||
      undefined,
    createdAt: new Date(u.created_at)
  }
}

export async function uploadProductImage(file: File, path?: string): Promise<string> {
  const supabase = getSupabase()
  const fileName = path || `${Date.now()}_${file.name}`
  const { data, error } = await supabase.storage
    .from('product-images')
    .upload(fileName, file, { upsert: true, cacheControl: '3600' })
  if (error) throw error
  const { data: urlData } = supabase.storage
    .from('product-images')
    .getPublicUrl(data.path)
  return urlData.publicUrl
}

export async function listPaginated<T>({
  table,
  page = 1,
  pageSize = 20,
  select = '*',
  filters = [] as Array<{ column: string; op?: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'ilike' | 'contains'; value: unknown }>,
  orderBy,
  ascending = false
}: {
  table: string
  page?: number
  pageSize?: number
  select?: string
  filters?: Array<{ column: string; op?: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'ilike' | 'contains'; value: unknown }>
  orderBy?: string
  ascending?: boolean
}): Promise<{ items: T[]; count: number | null }> {
  const supabase = getSupabase()
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1
  let query = supabase.from(table).select(select, { count: 'exact' }).range(from, to)
  for (const f of filters) {
    const op = f.op || 'eq'
    switch (op) {
      case 'eq':
        query = query.eq(f.column, f.value as any)
        break
      case 'neq':
        query = query.neq(f.column, f.value as any)
        break
      case 'gt':
        query = query.gt(f.column, f.value as any)
        break
      case 'gte':
        query = query.gte(f.column, f.value as any)
        break
      case 'lt':
        query = query.lt(f.column, f.value as any)
        break
      case 'lte':
        query = query.lte(f.column, f.value as any)
        break
      case 'like':
        query = query.like(f.column, String(f.value))
        break
      case 'ilike':
        query = query.ilike(f.column, String(f.value))
        break
      case 'contains':
        query = query.contains(f.column, f.value as any)
        break
      default:
        query = query.eq(f.column, f.value as any)
    }
  }
  if (orderBy) {
    query = query.order(orderBy, { ascending })
  }
  const { data, count, error } = await query
  if (error) throw error
  return { items: (data as T[]) || [], count: count ?? null }
}

export async function isAdmin(userId: string): Promise<boolean> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('admins')
    .select('id')
    .eq('id', userId)
    .maybeSingle()
  if (error) return false
  return Boolean(data)
}

export async function upsertProduct(row: {
  id?: string
  name: string
  slug: string
  description?: string
  price: number
  original_price?: number | null
  status?: string
  quantity?: number
  images?: string[]
  colors?: string[]
  sizes?: string[]
  featured?: boolean
  brand?: string
}): Promise<string> {
  const supabase = getSupabase()

  // Map status values from frontend to database
  let mappedStatus = row.status ?? 'draft'
  if (mappedStatus === 'active') mappedStatus = 'active'
  else if (mappedStatus === 'published') mappedStatus = 'active'

  const payload: any = {
    name: row.name,
    slug: row.slug,
    description: row.description ?? null,
    price: row.price,
    original_price: row.original_price ?? null,
    status: mappedStatus,
    quantity: row.quantity ?? 0,
    images: row.images ?? [],
    colors: row.colors ?? [],
    sizes: row.sizes ?? [],
    featured: row.featured ?? false,
    brand: row.brand ?? null,
  }

  // Only include ID for updates, not for new products
  if (row.id) {
    payload.id = row.id;
  }

  const { data, error } = await supabase
    .from('products')
    .upsert(payload, { onConflict: row.id ? 'id' : undefined })
    .select('id')
    .maybeSingle()
  if (error) throw error
  return data?.id as string
}

export async function deleteProduct(id: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw error
}

export async function logAdminAction(action: {
  admin_id: string
  action: string
  resource_type: string
  resource_id?: string
  before?: any
  after?: any
  success?: boolean
  error?: string
}): Promise<void> {
  const supabase = getSupabase()
  const payload = {
    admin_id: action.admin_id,
    action: action.action,
    resource_type: action.resource_type,
    resource_id: action.resource_id ?? null,
    before: action.before ?? null,
    after: action.after ?? null,
    success: action.success ?? true,
    error: action.error ?? null,
  }
  await supabase.from('audit_logs').insert(payload)
}

export async function updateSetting(key: string, value: any, adminId?: string): Promise<void> {
  const supabase = getSupabase()
  const { data: beforeData } = await supabase.from('settings').select('value').eq('key', key).maybeSingle()
  const { error } = await supabase
    .from('settings')
    .upsert({ key, value, updated_by: adminId || null, updated_at: new Date().toISOString() }, { onConflict: 'key' })
  if (error) throw error
  if (adminId) {
    await logAdminAction({
      admin_id: adminId,
      action: 'update_setting',
      resource_type: 'setting',
      resource_id: key,
      before: beforeData?.value ?? null,
      after: value,
      success: true,
    })
  }
}

export async function listAuditLogs(limit = 20): Promise<any[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('audit_logs')
    .select('timestamp,admin_id,action,resource_type,resource_id,success')
    .order('timestamp', { ascending: false })
    .limit(limit)
  if (error) return []
  return data as any[]
}
