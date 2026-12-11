import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/app/lib/supabase/server'

export const dynamic = 'force-dynamic'

const key = 'conservatory_book_v1'
const themes = ['cover', 'paper', 'ivory', 'light', 'navy']
const fonts = ['small', 'normal', 'large']
const aligns = ['left', 'center']
const noCache = { 'Cache-Control': 'no-store' }
type Data = Record<string, unknown>

function object(value: unknown): value is Data {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function httpsUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}

function valid(value: unknown): value is Data {
  if (!object(value) || Object.keys(value).length > 22) return false
  return Object.entries(value).every(([id, page]) => {
    if (!/^(?:[1-9]|1[0-9]|2[0-2])$/.test(id) || !object(page)) return false
    const { title, date, body, caption, image, alt, theme, font, align, sources, chapters, richBody } = page
    if (chapters !== undefined && (id !== '2' || !Array.isArray(chapters) ||
      chapters.length > 22 || !chapters.every(entry => object(entry) &&
        typeof entry.date === 'string' && !!entry.date.trim() && entry.date.length <= 70 &&
        typeof entry.title === 'string' && !!entry.title.trim() && entry.title.length <= 180 &&
        typeof entry.page === 'number' && Number.isInteger(entry.page) && entry.page >= 1 && entry.page <= 22))) return false
    if (typeof title !== 'string' || !title.trim() || title.length > 180) return false
    if (typeof date !== 'string' || date.length > 100) return false
    if (typeof body !== 'string' || body.length > 10000) return false
    if (richBody !== undefined && (typeof richBody !== 'string' || richBody.length > 40000)) return false
    if (typeof caption !== 'string' || caption.length > 1000) return false
    if (typeof alt !== 'string' || alt.length > 400) return false
    if (typeof image !== 'string' || image.length > 1500 ||
        (image !== '' && image !== 'original' && !httpsUrl(image))) return false
    if (typeof theme !== 'string' || !themes.includes(theme) ||
        typeof font !== 'string' || !fonts.includes(font) ||
        typeof align !== 'string' || !aligns.includes(align)) return false
    if (!Array.isArray(sources) || sources.length > 16 || !sources.every(source =>
      object(source) && typeof source.label === 'string' && !!source.label.trim() &&
      source.label.length <= 240 && typeof source.url === 'string' &&
      source.url.length <= 2000 && httpsUrl(source.url))) return false
    return [...(body + '\n' + caption).matchAll(/\[(\d+)\]/g)].every(
      match => Number(match[1]) >= 1 && Number(match[1]) <= sources.length
    )
  })
}

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: noCache })
}

async function isAdmin(supabase: ReturnType<typeof createClient>) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false
  const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  return data?.role === 'anna'
}

export async function GET(request: NextRequest) {
  const supabase = createClient()
  if (request.nextUrl.searchParams.has('editor') && !await isAdmin(supabase)) {
    return json({ error: 'Hãy đăng nhập bằng tài khoản quản trị.' }, 403)
  }
  const { data, error } = await supabase.from('site_settings')
    .select('value,updated_at').eq('key', key).maybeSingle()
  if (error) return json({ error: 'Không tải được nội dung đã lưu.' }, 503)
  if (!data) return json({ pages: {}, version: null })
  try {
    const pages: unknown = JSON.parse(data.value)
    if (valid(pages)) return json({ pages, version: data.updated_at })
  } catch {}
  return json({ error: 'Nội dung đã lưu không hợp lệ.' }, 500)
}

export async function PUT(request: NextRequest) {
  if (request.headers.get('origin') !== request.nextUrl.origin) {
    return json({ error: 'Yêu cầu phải đến từ website này.' }, 403)
  }
  const supabase = createClient()
  if (!await isAdmin(supabase)) return json({ error: 'Tài khoản chưa có quyền quản trị.' }, 403)
  const raw = await request.text()
  if (raw.length > 500000) return json({ error: 'Nội dung vượt giới hạn lưu.' }, 413)
  let input: unknown
  try { input = JSON.parse(raw) } catch { return json({ error: 'Dữ liệu không hợp lệ.' }, 400) }
  if (!object(input) || !valid(input.pages) ||
      (input.version !== null && (typeof input.version !== 'string' ||
      !Number.isFinite(Date.parse(input.version))))) {
    return json({ error: 'Kiểm tra nội dung, liên kết HTTPS và số chú thích.' }, 400)
  }
  const updated_at = new Date().toISOString()
  const value = JSON.stringify(input.pages)
  if (input.version === null) {
    const { error } = await supabase.from('site_settings').insert({ key, value, updated_at })
    if (error?.code === '23505') return json({ error: 'Sách vừa được cập nhật. Tải lại trước khi sửa.' }, 409)
    if (error) return json({ error: 'Không lưu được. Kiểm tra quyền ghi site_settings.' }, 503)
  } else {
    const { data, error } = await supabase.from('site_settings').update({ value, updated_at })
      .eq('key', key).eq('updated_at', input.version).select('key').maybeSingle()
    if (error) return json({ error: 'Không lưu được nội dung.' }, 503)
    if (!data) return json({ error: 'Sách vừa được cập nhật hoặc tài khoản thiếu quyền ghi. Tải lại trang.' }, 409)
  }
  return json({ version: updated_at })
}
