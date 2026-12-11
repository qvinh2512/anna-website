'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { createClient } from '../lib/supabase/client'

type Resource = { id: string; title: string; description: string; kind: string; url: string }
const key = 'anna_resources_v1'
const book: Resource = {
  id: 'nhac-vien-70-nam',
  title: 'Hành trình 70 năm Nhạc viện TP. Hồ Chí Minh',
  description: 'Sách lật 21 trang về lịch sử Nhạc viện từ 1956 đến 2026, với ảnh tư liệu và chú thích theo từng trang.',
  kind: 'Sách lật',
  url: '/hanh-trinh-70-nam-nhac-vien-tphcm.html',
}
const empty = { id: '', title: '', description: '', kind: 'Tài liệu', url: '' }
const field = 'mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-900'

function safeUrl(value: string) {
  if (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) return true
  try { return new URL(value).protocol === 'https:' } catch { return false }
}

function parseResources(value: string): Resource[] {
  const entries: unknown = JSON.parse(value)
  if (!Array.isArray(entries) || !entries.every(item =>
    item && ['id','title','description','kind','url'].every(key => typeof item[key] === 'string') &&
    safeUrl(item.url))) throw new Error('Danh sách tư liệu đã lưu không hợp lệ.')
  return entries
}

export default function ResourcesPage() {
  const [items, setItems] = useState<Resource[]>([])
  const [admin, setAdmin] = useState(false)
  const [ready, setReady] = useState(false)
  const [form, setForm] = useState<Resource>(empty)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const client = createClient()
    async function load() {
      try {
        const { data, error } = await client.from('site_settings').select('value,updated_at').eq('key', key).maybeSingle()
        if (error) throw new Error(error.message)
        if (!active) return
        if (data) {
          setItems(parseResources(data.value))
          setVersion(data.updated_at)
        }
        setReady(true)
        const { data: { user } } = await client.auth.getUser()
        if (!user || !active) return
        const { data: profile } = await client.from('profiles').select('role').eq('id', user.id).maybeSingle()
        if (active) setAdmin(profile?.role === 'anna')
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : 'Không tải được danh sách tư liệu.')
      }
    }
    void load()
    return () => { active = false }
  }, [])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!admin || !ready || busy) return
    const title = form.title.trim()
    if (!title || (!file && !safeUrl(form.url.trim()))) {
      setMessage('Hãy nhập tên tư liệu và liên kết HTTPS hoặc chọn tệp PDF.')
      return
    }
    if (file && (file.type !== 'application/pdf' || file.size > 10 * 1024 * 1024)) {
      setMessage('Chọn một tệp PDF tối đa 10 MB.')
      return
    }
    setBusy(true)
    setMessage('')
    const client = createClient()
    let uploadedPath = ''
    try {
      let url = form.url.trim()
      if (file) {
        const path = 'tu-lieu/' + crypto.randomUUID() + '.pdf'
        const { data, error } = await client.storage.from('anna-images').upload(path, file)
        if (error) throw new Error('Không tải được PDF. Có thể lưu bằng đường dẫn HTTPS. ' + error.message)
        uploadedPath = data.path
        url = client.storage.from('anna-images').getPublicUrl(uploadedPath).data.publicUrl
      }
      const item = { ...form, id: form.id || crypto.randomUUID(), title, url }
      const list = form.id ? items.map(entry => entry.id === form.id ? item : entry) : [item, ...items]
      const updated_at = new Date().toISOString()
      const value = JSON.stringify(list)
      const write = version
        ? client.from('site_settings').update({ value, updated_at }).eq('key', key).eq('updated_at', version)
        : client.from('site_settings').insert({ key, value, updated_at })
      const { data, error } = await write.select('updated_at').maybeSingle()
      if (error || !data) throw new Error('Không lưu được tư liệu. Tải lại trang để kiểm tra bản cập nhật mới nhất.')
      uploadedPath = ''
      setVersion(data.updated_at)
      setItems(list)
      setForm(empty)
      setFile(null)
      event.currentTarget?.reset()
      setMessage('Đã xuất bản tư liệu.')
    } catch (error) {
      if (uploadedPath) await client.storage.from('anna-images').remove([uploadedPath])
      setMessage(error instanceof Error ? error.message : 'Không lưu được tư liệu.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:py-16">
      <header className="mb-8 border-b border-stone-200 pb-6 dark:border-stone-700">
        <h1 className="font-sans tracking-normal text-4xl font-semibold sm:text-5xl">Tư liệu</h1>
        <p className="mt-3 text-sm text-stone-600 dark:text-stone-300">Sách, tài liệu và tư liệu về âm nhạc.</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {[book, ...items].map(item => (
          <li key={item.id} className="rounded-2xl border border-stone-200 bg-stone-50 p-5 dark:border-stone-700 dark:bg-stone-900">
            <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">{item.kind}</p>
            <h2 className="mt-2 font-sans tracking-normal text-2xl font-semibold leading-tight">{item.title}</h2>
            {item.description && <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">{item.description}</p>}
            <div className="mt-4 flex flex-wrap gap-3">
              <a className="font-medium text-rose-700 underline underline-offset-4 dark:text-rose-300" href={item.url}>
                {item.id === book.id ? 'Mở sách →' : 'Mở tư liệu →'}
              </a>
              {admin && (item.id === book.id
                ? <a className="underline" href={book.url + '?chinh-sua=1'}>Chỉnh nội dung sách</a>
                : <button className="underline" onClick={() => { setForm(item); setFile(null); document.getElementById('manage-resources')?.scrollIntoView() }}>Sửa thông tin</button>)}
            </div>
          </li>
        ))}
      </ul>
      {admin && ready && (
        <section id="manage-resources" className="mt-10 scroll-mt-24 rounded-2xl border border-stone-200 p-5 dark:border-stone-700">
          <h2 className="font-sans tracking-normal text-2xl font-semibold">{form.id ? 'Sửa tư liệu' : 'Thêm tư liệu'}</h2>
          <form className="mt-4 grid gap-4" onSubmit={save}>
            <label>Tiêu đề<input className={field} required maxLength={160} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
            <label>Loại tư liệu<input className={field} required maxLength={45} value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })} /></label>
            <label>Mô tả<textarea className={field} maxLength={500} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
            <label>Liên kết<input className={field} placeholder="https://…" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} /></label>
            <label>Hoặc tải tệp PDF tối đa 10 MB<input key={form.id} className={field} type="file" accept="application/pdf" onChange={e => setFile(e.target.files?.[0] ?? null)} /></label>
            <div className="flex gap-3">
              <button disabled={busy} className="rounded-lg bg-rose-700 px-4 py-2 font-medium text-white disabled:opacity-50">{busy ? 'Đang lưu…' : 'Lưu và xuất bản'}</button>
              {form.id && <button type="button" onClick={() => { setForm(empty); setFile(null) }}>Hủy</button>}
            </div>
          </form>
        </section>
      )}
      {message && <p role="status" className="mt-4 text-sm">{message}</p>}
    </main>
  )
}
