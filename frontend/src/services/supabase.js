import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in frontend/.env.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

/**
 * Verifies connectivity to Supabase by querying the laboratories table.
 */
export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from('laboratories')
    .select('id, name, block')
    .limit(1)

  if (error) {
    return { ok: false, error: error.message }
  }

  return { ok: true, sampleCount: data?.length ?? 0 }
}

