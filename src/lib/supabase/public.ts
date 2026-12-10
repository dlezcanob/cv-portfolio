/**
 * Cliente Supabase sin sesión ni cookies.
 * Para lecturas públicas (página pública) y tareas del servidor como el keep-alive.
 */
import { createClient } from '@supabase/supabase-js'

export function createPublicSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )
}
