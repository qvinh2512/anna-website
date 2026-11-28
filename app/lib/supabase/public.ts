// Kết nối chỉ-đọc cho các trang công khai — không dùng cookie đăng nhập,
// nhờ vậy trang được dựng sẵn và lưu cache (tải nhanh hơn nhiều)
import { createClient } from '@supabase/supabase-js'

export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )
}
