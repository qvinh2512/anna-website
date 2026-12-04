// Quản lý tài khoản thành viên: xem email, mật khẩu do admin cấp, cấp lại mật khẩu, tạo tài khoản mới.
// Chỉ tài khoản có vai trò 'anna' hoặc 'admin' gọi được.
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/app/lib/supabase/server'
import { createAdminClient } from '@/app/lib/supabase/admin'

export const dynamic = 'force-dynamic'

const NO_KEY = 'Chưa cấu hình SUPABASE_SERVICE_ROLE_KEY trên Vercel nên chưa quản lý được mật khẩu.'

async function requireAdmin() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  return profile && ['anna', 'admin'].includes(profile.role) ? user : null
}

// Mật khẩu dễ đọc, dễ gửi qua Zalo: ví dụ "violin-48271"
function generatePassword() {
  const words = ['violin', 'melody', 'sonata', 'allegro', 'canvas', 'cello', 'piano', 'forte', 'tempo', 'rondo']
  const bytes = new Uint32Array(2)
  crypto.getRandomValues(bytes)
  const word = words[bytes[0] % words.length]
  const num = String(10000 + (bytes[1] % 90000))
  return `${word}-${num}`
}

export async function GET() {
  const me = await requireAdmin()
  if (!me) return NextResponse.json({ error: 'Không có quyền' }, { status: 403 })
  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: NO_KEY, users: [] }, { status: 200 })

  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 })
  if (error) return NextResponse.json({ error: error.message, users: [] }, { status: 500 })

  const users = data.users.map(u => ({
    id: u.id,
    email: u.email || '',
    password: typeof u.app_metadata?.issued_password === 'string' ? u.app_metadata.issued_password : null,
    passwordIssuedAt: typeof u.app_metadata?.issued_password_at === 'string' ? u.app_metadata.issued_password_at : null,
    lastSignIn: u.last_sign_in_at || null,
  }))
  return NextResponse.json({ users })
}

export async function POST(req: NextRequest) {
  const me = await requireAdmin()
  if (!me) return NextResponse.json({ error: 'Không có quyền' }, { status: 403 })
  const admin = createAdminClient()
  if (!admin) return NextResponse.json({ error: NO_KEY }, { status: 500 })

  const body = await req.json().catch(() => ({}))
  const password = (typeof body.password === 'string' && body.password.trim()) || generatePassword()
  if (password.length < 6) return NextResponse.json({ error: 'Mật khẩu cần ít nhất 6 ký tự.' }, { status: 400 })
  const issued = { issued_password: password, issued_password_at: new Date().toISOString() }

  // 1) Cấp lại mật khẩu cho tài khoản đã có
  if (body.action === 'reset') {
    if (typeof body.id !== 'string') return NextResponse.json({ error: 'Thiếu tài khoản' }, { status: 400 })
    const { data: found, error: getErr } = await admin.auth.admin.getUserById(body.id)
    if (getErr || !found.user) return NextResponse.json({ error: 'Không tìm thấy tài khoản' }, { status: 404 })
    const { error } = await admin.auth.admin.updateUserById(body.id, {
      password,
      app_metadata: { ...found.user.app_metadata, ...issued },
    })
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json({ ok: true, password })
  }

  // 2) Tạo tài khoản mới (đã xác nhận email, đã duyệt)
  if (body.action === 'create') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : ''
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : ''
    const role = ['member', 'admin', 'anna'].includes(body.role) ? body.role : 'member'
    if (!email.includes('@')) return NextResponse.json({ error: 'Email không hợp lệ' }, { status: 400 })

    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, username },
      app_metadata: issued,
    })
    if (error || !data.user) return NextResponse.json({ error: error?.message || 'Không tạo được tài khoản' }, { status: 400 })

    // Hồ sơ thường được tạo tự động khi có tài khoản mới; cập nhật (hoặc tạo) cho chắc
    await admin.from('profiles').upsert({
      id: data.user.id, full_name: fullName, username, role, is_approved: true,
    })
    return NextResponse.json({ ok: true, password, id: data.user.id })
  }

  return NextResponse.json({ error: 'Yêu cầu không hợp lệ' }, { status: 400 })
}
