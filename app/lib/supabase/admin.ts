// Supabase với quyền quản trị (service role) — CHỈ dùng trong code chạy trên server (app/api/...)
// Cần biến môi trường SUPABASE_SERVICE_ROLE_KEY trên Vercel. Tuyệt đối không import file này vào trang 'use client'.
import { createClient } from '@supabase/supabase-js'

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}
