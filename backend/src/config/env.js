import dotenv from 'dotenv'

dotenv.config()

const rawPort = Number.parseInt(process.env.PORT ?? '5000', 10)

export const env = {
  port: Number.isNaN(rawPort) ? 5000 : rawPort,
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  supabaseUrl: process.env.SUPABASE_URL ?? '',
  supabasePublishableKey:
    process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
}

export function validateEnv() {
  const missing = []
  if (!env.supabaseUrl) missing.push('SUPABASE_URL')
  if (!env.supabasePublishableKey) missing.push('SUPABASE_PUBLISHABLE_KEY')

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }
}
