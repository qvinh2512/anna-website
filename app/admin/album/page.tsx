'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import { createClient } from '../../lib/supabase/client'
import ViolinAlbum from '@/components/ViolinAlbum'
import {
  DEFAULT_VIOLIN_ALBUM,
  parseViolinAlbum,
  resolveViolinAlbum,
  type ViolinAlbumContent,
  type ViolinAlbumPage,
} from '@/lib/violin-album'

const KEY = 'violin_album_json'
const MAX_IMAGE_SIZE = 10 * 1024 * 1024
type EditableField = Exclude<keyof ViolinAlbumPage, 'id' | 'kind'>

function createPage(id = ''): ViolinAlbumPage {
  return {
    id,
    kind: 'story',
    year: String(new Date().getFullYear()),
    title: '',
    titleEn: '',
    detail: '',
    detailEn: '',
    image: '',
    alt: '',
    altEn: '',
  }
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Lỗi không xác định'
}

export default function AdminAlbumPage() {
  const supabase = createClient()
  const [content, setContent] = useState<ViolinAlbumContent>(DEFAULT_VIOLIN_ALBUM)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState<string | 'new' | null>(null)
  const [form, setForm] = useState<ViolinAlbumPage>(() => createPage())
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const { data, error: queryError } = await supabase
          .from('site_settings')
          .select('value')
          .eq('key', KEY)
          .maybeSingle()

        if (!active) return
        if (queryError) {
          setLoadError(`Không tải được album: ${queryError.message}`)
          return
        }
        if (data?.value) {
          const parsed = parseViolinAlbum(data.value)
          if (!parsed) {
            setLoadError('Dữ liệu album đang lưu không hợp lệ. Không thể chỉnh sửa an toàn.')
            return
          }
          // Bản lưu cũ hơn album mới trong code → mở album mới (nhấn “Lưu album” để ghi lại)
          setContent(resolveViolinAlbum(data.value))
        }
      } catch (loadError) {
        if (active) setLoadError(`Không tải được album: ${errorMessage(loadError)}`)
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => { active = false }
  }, [])

  const field = (key: EditableField) => ({
    value: form[key],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(current => ({ ...current, [key]: event.target.value })),
  })

  const openNew = () => {
    setError('')
    setNotice('')
    setForm(createPage(crypto.randomUUID()))
    setEditing('new')
  }

  const openEdit = (page: ViolinAlbumPage) => {
    setError('')
    setNotice('')
    setForm({ ...page })
    setEditing(page.id)
  }

  const savePage = () => {
    const title = form.title.trim()
    if (!title) {
      setError('Hãy nhập tiêu đề tiếng Việt cho trang.')
      return
    }

    const clean: ViolinAlbumPage = {
      ...form,
      year: form.year.trim(),
      title,
      titleEn: form.titleEn.trim() || title,
      detail: form.detail.trim(),
      detailEn: form.detailEn.trim() || form.detail.trim(),
      image: form.image.trim(),
      alt: form.alt.trim(),
      altEn: form.altEn.trim() || form.alt.trim(),
    }
    const pages = editing === 'new'
      ? [...content.pages, clean]
      : content.pages.map(page => page.id === editing ? clean : page)

    setContent(current => ({ ...current, pages }))
    setEditing(null)
    setError('')
    setNotice('Trang đã cập nhật trong bản nháp. Nhấn “Lưu album” để xuất bản.')
  }

  const removePage = (page: ViolinAlbumPage) => {
    if (content.pages.length <= 1) {
      setError('Album cần có ít nhất một trang.')
      return
    }
    if (!confirm(`Xoá trang “${page.title}”?`)) return

    setContent(current => ({
      ...current,
      pages: current.pages.filter(item => item.id !== page.id),
    }))
    setEditing(null)
    setError('')
    setNotice('Trang đã xoá khỏi bản nháp. Nhấn “Lưu album” để xuất bản.')
  }

  const movePage = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= content.pages.length) return
    setContent(current => {
      const pages = [...current.pages]
      ;[pages[index], pages[target]] = [pages[target], pages[index]]
      return { ...current, pages }
    })
    setNotice('Thứ tự đã đổi trong bản nháp. Nhấn “Lưu album” để xuất bản.')
  }

  const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Chỉ chấp nhận tệp ảnh.')
      return
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError('Ảnh phải nhỏ hơn 10 MB.')
      return
    }

    setUploading(true)
    setError('')
    try {
      const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
      const path = `violin-album/${Date.now()}-${crypto.randomUUID()}.${extension}`
      const { data, error: uploadError } = await supabase.storage
        .from('anna-images')
        .upload(path, file, { cacheControl: '3600', upsert: false })

      if (uploadError) {
        setError(`Tải ảnh thất bại: ${uploadError.message}`)
        return
      }

      const { data: urlData } = supabase.storage.from('anna-images').getPublicUrl(data.path)
      setForm(current => ({ ...current, image: urlData.publicUrl }))
      setNotice('Ảnh đã tải lên. Nhấn “Thêm trang” hoặc “Cập nhật trang”, rồi lưu album để xuất bản.')
    } catch (uploadError) {
      setError(`Tải ảnh thất bại: ${errorMessage(uploadError)}`)
    } finally {
      setUploading(false)
    }
  }

  const saveAlbum = async () => {
    const title = content.title.trim()
    if (!title) {
      setError('Hãy nhập tên album tiếng Việt.')
      return
    }
    if (content.pages.length === 0) {
      setError('Album cần có ít nhất một trang.')
      return
    }

    const next: ViolinAlbumContent = {
      ...content,
      title,
      titleEn: content.titleEn.trim() || title,
    }
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const { error: saveError } = await supabase.from('site_settings').upsert({
        key: KEY,
        value: JSON.stringify(next),
        updated_at: new Date().toISOString(),
      })

      if (saveError) {
        setError(`Lưu album thất bại: ${saveError.message}`)
        return
      }

      setContent(next)
      try {
        const response = await fetch('/api/revalidate', { method: 'POST' })
        if (!response.ok) {
          setNotice('Đã lưu album, nhưng chưa làm mới được cache. Trang công khai sẽ tự cập nhật trong tối đa một phút.')
          return
        }
      } catch {
        setNotice('Đã lưu album, nhưng chưa làm mới được cache. Trang công khai sẽ tự cập nhật trong tối đa một phút.')
        return
      }
      setNotice('Đã lưu và cập nhật album trên trang công khai.')
    } catch (saveError) {
      setError(`Lưu album thất bại: ${errorMessage(saveError)}`)
    } finally {
      setSaving(false)
    }
  }

  const input = 'w-full rounded-xl border px-3 py-2 text-sm focus:border-rose-300 focus:outline-none'
  const label = 'mb-1 block text-xs uppercase tracking-wide text-gray-400'
  const isEditing = editing !== null

  if (loading) return <p className="text-sm text-gray-400">Đang tải album…</p>
  if (loadError) {
    return (
      <div className="max-w-3xl rounded-2xl border border-red-100 bg-white p-6">
        <h1 className="mb-2 text-2xl font-semibold">Album hành trình</h1>
        <p role="alert" className="text-sm text-red-600">{loadError}</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold" style={{ fontFamily: "'Playfair Display',serif" }}>📖 Album “Hành trình của Anna”</h1>
          <p className="mt-1 text-sm text-gray-400">Thêm, sửa, xoá, đổi thứ tự trang — xem trước ngay bên dưới.</p>
        </div>
        <div className="flex gap-2">
          <a href="/ghi-nhan" target="_blank" rel="noreferrer" className="rounded-xl border px-4 py-2 text-sm text-gray-600 hover:bg-white">
            Xem trang ↗
          </a>
          <button onClick={saveAlbum} disabled={saving || isEditing} className="rounded-xl bg-rose-500 px-4 py-2 text-sm text-white hover:bg-rose-600 disabled:opacity-50">
            {saving ? 'Đang lưu…' : '💾 Lưu album'}
          </button>
        </div>
      </div>
      <p className="mb-6 text-sm text-gray-400">
        Nội dung hiển thị trên cả trang tiếng Việt và English. Thay đổi thứ tự bằng mũi tên; các chỉnh sửa chỉ xuất bản sau khi lưu album.
      </p>

      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}

      <section className="mb-6 space-y-4 rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
        <h2 className="font-semibold">Tên album</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>Tiếng Việt *</label>
            <input
              value={content.title}
              onChange={event => setContent(current => ({ ...current, title: event.target.value }))}
              className={input}
            />
          </div>
          <div>
            <label className={label}>English</label>
            <input
              value={content.titleEn}
              onChange={event => setContent(current => ({ ...current, titleEn: event.target.value }))}
              className={input}
            />
          </div>
        </div>
      </section>

      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-semibold">Các trang ({content.pages.length})</h2>
        <button onClick={openNew} className="rounded-xl bg-rose-500 px-4 py-2 text-sm text-white hover:bg-rose-600">
          + Thêm trang
        </button>
      </div>

      {isEditing && (
        <section className="mb-6 space-y-4 rounded-2xl border bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">{editing === 'new' ? 'Thêm trang mới' : 'Sửa trang'}</h2>
            <button onClick={() => setEditing(null)} className="text-sm text-gray-500 hover:text-gray-800">Đóng</button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>Kiểu trang</label>
              <select
                value={form.kind}
                onChange={event => setForm(current => ({
                  ...current,
                  kind: event.target.value === 'intro' ? 'intro' : 'story',
                }))}
                className={input}
              >
                <option value="intro">Trang mở đầu</option>
                <option value="story">Trang nội dung / ảnh</option>
              </select>
            </div>
            <div>
              <label className={label}>Năm hoặc khoảng năm</label>
              <input {...field('year')} placeholder="2026" className={input} />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-500">🇻🇳 Tiếng Việt</p>
              <div><label className={label}>Tiêu đề *</label><input {...field('title')} className={input} /></div>
              <div><label className={label}>Mô tả</label><textarea rows={4} {...field('detail')} className={input} /></div>
              <div><label className={label}>Mô tả ảnh</label><input {...field('alt')} className={input} /></div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-500">🇬🇧 English (để trống để dùng tiếng Việt)</p>
              <div><label className={label}>Title</label><input {...field('titleEn')} className={input} /></div>
              <div><label className={label}>Description</label><textarea rows={4} {...field('detailEn')} className={input} /></div>
              <div><label className={label}>Image description</label><input {...field('altEn')} className={input} /></div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className={label}>Đường dẫn ảnh</label>
              <input {...field('image')} placeholder="https://… hoặc /ten-anh.jpg" className={input} />
            </div>
            <label className="inline-flex cursor-pointer items-center rounded-xl border px-4 py-2 text-sm hover:bg-gray-50">
              {uploading ? 'Đang tải ảnh…' : 'Chọn ảnh để tải lên (tối đa 10 MB)'}
              <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={uploadImage} />
            </label>
            {form.image && (
              <div className="flex items-center gap-3">
                <img src={form.image} alt="" className="h-24 w-32 rounded-xl border object-cover" />
                <button onClick={() => setForm(current => ({ ...current, image: '' }))} className="text-sm text-red-500">
                  Bỏ ảnh
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button onClick={savePage} disabled={uploading} className="rounded-xl bg-rose-500 px-5 py-2 text-sm text-white hover:bg-rose-600 disabled:opacity-50">
              {editing === 'new' ? 'Thêm vào bản nháp' : 'Cập nhật trang'}
            </button>
            <button onClick={() => setEditing(null)} className="rounded-xl border px-5 py-2 text-sm hover:bg-gray-50">
              Huỷ
            </button>
          </div>
        </section>
      )}

      <div className="space-y-3">
        {content.pages.map((page, index) => (
          <article key={page.id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-4 shadow-sm sm:flex-nowrap sm:gap-4">
            {page.image
              ? <img src={page.image} alt="" className="h-16 w-20 flex-shrink-0 rounded-lg border object-cover" />
              : <div className="flex h-16 w-20 flex-shrink-0 items-center justify-center rounded-lg border border-dashed text-2xl">🎻</div>}
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-xs text-gray-400">
                Trang {index + 1} · {page.kind === 'intro' ? 'Mở đầu' : 'Nội dung'}{page.year ? ` · ${page.year}` : ''}
              </p>
              <h3 className="truncate font-medium text-gray-900">{page.title || 'Chưa có tiêu đề'}</h3>
              <p className="truncate text-sm text-gray-500">{page.detail}</p>
            </div>
            <div className="flex w-full flex-shrink-0 items-center justify-end gap-1 border-t pt-2 sm:w-auto sm:border-0 sm:pt-0">
              <button title="Lên" aria-label={`Đưa trang ${index + 1} lên`} onClick={() => movePage(index, -1)} disabled={index === 0} className="h-8 w-8 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30">↑</button>
              <button title="Xuống" aria-label={`Đưa trang ${index + 1} xuống`} onClick={() => movePage(index, 1)} disabled={index === content.pages.length - 1} className="h-8 w-8 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30">↓</button>
              <button onClick={() => openEdit(page)} className="rounded-lg border px-3 py-1.5 text-xs hover:bg-gray-50">Sửa</button>
              <button onClick={() => removePage(page)} className="rounded-lg border border-red-100 px-3 py-1.5 text-xs text-red-500 hover:bg-red-50">Xoá</button>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-10 rounded-2xl border bg-[#fffbf5] p-4 sm:p-6">
        <p className="mb-4 text-xs uppercase tracking-wide text-gray-400">👀 Xem trước (bản nháp, chưa lưu)</p>
        <ViolinAlbum lang="vi" album={content} />
      </section>
    </div>
  )
}
