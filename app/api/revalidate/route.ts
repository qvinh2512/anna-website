// Làm mới cache toàn trang ngay sau khi Anna lưu bài / cài đặt (chỉ tài khoản quản trị gọi được)
import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { createClient } from '@/app/lib/supabase/server'

export async function POST() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ ok: false }, { status: 401 })
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'anna') return NextResponse.json({ ok: false }, { status: 403 })
  revalidatePath('/', 'layout')
  return NextResponse.json({ ok: true })
}
