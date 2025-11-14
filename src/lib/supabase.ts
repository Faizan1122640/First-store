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
