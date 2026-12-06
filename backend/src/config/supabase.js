import { createClient } from '@supabase/supabase-js'
import { env, validateEnv } from './env.js'

let readClient = null
let writeClient = null

/**
 * Returns the Supabase client configured with the publishable (anon) key.
 */
export function getSupabaseClient() {
  if (!readClient) {
    validateEnv()
    readClient = createClient(env.supabaseUrl, env.supabasePublishableKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  }
  return readClient
}

/**
 * Returns the admin client if SUPABASE_SERVICE_ROLE_KEY is set, otherwise falls back
 * to the publishable client.
 */
export function getSupabaseWriteClient() {
  if (!writeClient) {
    validateEnv()
    const key = env.supabaseServiceRoleKey || env.supabasePublishableKey
    writeClient = createClient(env.supabaseUrl, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  }
  return writeClient
}
