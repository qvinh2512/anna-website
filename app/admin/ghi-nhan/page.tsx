'use client'
// Quản lý trang Ghi nhận (/ghi-nhan và /en/milestones)
// Dữ liệu lưu trong bảng site_settings, khoá "achievements_json"
import { useEffect, useState } from 'react'
import { createClient } from '../../lib/supabase/client'
import { ACHIEVEMENTS as DEFAULTS, TYPE_LABEL, type Achievement } from '@/lib/achievements'
import { refreshSite } from '@/lib/refresh-site'

const KEY = 'achievements_json'
const EMPTY: Achievement = {
  date: '', dateEn: '', year: new Date().getFullYear(), type: 'performance',
  title: '', titleEn: '', detail: '', detailEn: '', image: '',
}
const TYPES = Object.entries(TYPE_LABEL) as [Achievement['type'], (typeof TYPE_LABEL)[keyof typeof TYPE_LABEL]][]

export default function AdminGhiNhan() {
  const supabase = createClient()
  const [items, setItems] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<number | null>(null)   // -1 = mục mới
  const [form, setForm] = useState<Achievement>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    supabase.from('site_settings').select('value').eq('key', KEY).maybeSingle().then(({ data }) => {
      let list: Achievement[] = DEFAULTS
      try { const p = data?.value ? JSON.parse(data.value) : null; if (Array.isArray(p) && p.length) list = p } catch {}
      setItems(list); setLoading(false)
    })
  }, [])

  const show = (m: string) => { setToast(m); setTimeout(() => setToast(''), 2500) }

  const persist = async (list: Achievement[]) => {
    setSaving(true)
    // Năm mới nhất lên trên; trong cùng năm giữ nguyên thứ tự anh sắp
    const sorted = [...list].sort((a, b) => b.year - a.year)
    const { error } = await supabase.from('site_settings')
      .upsert({ key: KEY, value: JSON.stringify(sorted), updated_at: new Date().toISOString() })
    setSaving(false)
    if (error) { alert('Lỗi lưu: ' + error.message); return false }
    setItems(sorted); refreshSite(); show('✅ Đã lưu — trang Ghi nhận cập nhật ngay')
    return true
  }

  const openEdit = (i: number) => { setEditing(i); setForm(i === -1 ? { ...EMPTY } : { ...items[i] }) }

  const saveForm = async () => {
    if (!form.title.trim()) { alert('Nhập tên ghi nhận (tiếng Việt)'); return }
    const clean: Achievement = {
      ...form,
      year: Number(form.year) || new Date().getFullYear(),
      titleEn: form.titleEn || form.title,
      detailEn: form.detailEn || form.detail,
      dateEn: form.dateEn || form.date,
      image: form.image || undefined,
    }
    const list = editing === -1 ? [clean, ...items] : items.map((x, j) => (j === editing ? clean : x))
    if (await persist(list)) setEditing(null)
  }

  const remove = async (i: number) => {
    if (!confirm(`Xoá "${items[i].title}"?`)) return
    await persist(items.filter((_, j) => j !== i))
  }

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= items.length || items[j].year !== items[i].year) return
    const list = [...items]; [list[i], list[j]] = [list[j], list[i]]
    await persist(list)
  }

  const upload = async (file: File) => {
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `ghi-nhan/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from('anna-images').upload(path, file)
    if (error) { alert('Lỗi tải ảnh: ' + error.message); setUploading(false); return }
    const { data } = supabase.storage.from('anna-images').getPublicUrl(path)
    setForm(f => ({ ...f, image: data.publicUrl })); setUploading(false)
  }

  const F = (k: keyof Achievement) => ({
    value: String(form[k] ?? ''),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm(f => ({ ...f, [k]: e.target.value })),
  })
  const input = 'w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:border-rose-300'
  const label = 'block text-xs text-gray-400 uppercase tracking-wide mb-1'

  if (loading) return <p className="text-gray-400">Đang tải…</p>

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <h1 className="text-2xl" style={{ fontFamily: "'Playfair Display',serif" }}>🏆 Ghi nhận</h1>
        <div className="flex gap-2">
          <a href="/ghi-nhan" target="_blank" className="text-sm px-4 py-2 border rounded-xl text-gray-600 hover:bg-white">Xem trang ↗</a>
          <button onClick={() => openEdit(-1)} className="text-sm px-4 py-2 bg-rose-500 text-white rounded-xl hover:bg-rose-600">+ Thêm ghi nhận</button>
        </div>
      </div>
      <p className="text-sm text-gray-400 mb-6">Giải thưởng, biểu diễn, học tập, hoạt động cộng đồng. Hiện trên trang <b>Ghi nhận</b> và bản tiếng Anh <b>Milestones</b>.</p>

      {toast && <div className="mb-4 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-sm">{toast}</div>}

      {/* FORM */}
      {editing !== null && (
        <div className="bg-white rounded-2xl border shadow-sm p-4 sm:p-6 mb-8 space-y-4">
          <h2 className="font-semibold">{editing === -1 ? 'Thêm ghi nhận mới' : 'Sửa ghi nhận'}</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className={label}>Loại</label>
              <select {...F('type')} className={input}>
                {TYPES.map(([k, t]) => <option key={k} value={k}>{t.icon} {t.vi}</option>)}
              </select>
            </div>
            <div>
              <label className={label}>Năm (để xếp nhóm)</label>
              <input type="number" {...F('year')} className={input} />
            </div>
            <div>
              <label className={label}>Ngày hiển thị</label>
              <input {...F('date')} placeholder="26.07.2026 hoặc Hè 2025" className={input} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-500">🇻🇳 Tiếng Việt</p>
              <div><label className={label}>Tên ghi nhận *</label><input {...F('title')} className={input} /></div>
              <div><label className={label}>Mô tả</label><textarea rows={3} {...F('detail')} className={input} /></div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-500">🇬🇧 English (để trống = dùng bản tiếng Việt)</p>
              <div><label className={label}>Title</label><input {...F('titleEn')} className={input} /></div>
              <div><label className={label}>Description</label><textarea rows={3} {...F('detailEn')} className={input} /></div>
              <div><label className={label}>Date shown</label><input {...F('dateEn')} placeholder="Jul 2026" className={input} /></div>
            </div>
          </div>

          <div>
            <label className={label}>Ảnh (không bắt buộc)</label>
            <div className="flex items-center gap-4">
              {form.image
                ? <img src={form.image} alt="" className="w-32 h-24 object-cover rounded-xl border" />
                : <div className="w-32 h-24 rounded-xl border border-dashed flex items-center justify-center text-gray-300 text-2xl">🖼️</div>}
              <label className={`text-sm px-4 py-2 border rounded-xl cursor-pointer hover:bg-gray-50 ${uploading ? 'opacity-50' : ''}`}>
                {uploading ? 'Đang tải…' : form.image ? 'Đổi ảnh' : 'Chọn ảnh'}
                <input type="file" accept="image/*" className="hidden" disabled={uploading}
                  onChange={e => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = '' }} />
              </label>
              {form.image && <button onClick={() => setForm(f => ({ ...f, image: '' }))} className="text-sm text-red-500">Bỏ ảnh</button>}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button onClick={saveForm} disabled={saving || uploading} className="px-5 py-2 bg-rose-500 text-white rounded-xl text-sm hover:bg-rose-600 disabled:opacity-50">
              {saving ? 'Đang lưu…' : '💾 Lưu'}
            </button>
            <button onClick={() => setEditing(null)} className="px-5 py-2 border rounded-xl text-sm hover:bg-gray-50">Huỷ</button>
          </div>
        </div>
      )}

      {/* DANH SÁCH */}
      <div className="space-y-2">
        {items.map((a, i) => {
          const t = TYPE_LABEL[a.type] || TYPE_LABEL.performance
          const newYear = i === 0 || items[i - 1].year !== a.year
          return (
            <div key={i}>
              {newYear && <p className="text-2xl text-gray-300 mt-6 mb-2" style={{ fontFamily: "'Playfair Display',serif" }}>{a.year}</p>}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 bg-white rounded-xl border px-4 py-3">
                {a.image
                  ? <img src={a.image} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                  : <div className="w-14 h-14 rounded-lg bg-gray-50 flex items-center justify-center text-xl flex-shrink-0">{t.icon}</div>}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs mb-0.5">
                    <span className={`px-2 py-0.5 rounded-full border ${t.color}`}>{t.icon} {t.vi}</span>
                    <span className="text-gray-400">{a.date}</span>
                  </div>
                  <p className="font-medium text-gray-900 truncate">{a.title}</p>
                  <p className="text-xs text-gray-400 truncate">{a.detail}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 w-full sm:w-auto justify-end border-t sm:border-0 pt-2 sm:pt-0">
                  <button title="Lên" onClick={() => move(i, -1)} className="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-400">↑</button>
                  <button title="Xuống" onClick={() => move(i, 1)} className="w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-400">↓</button>
                  <button onClick={() => openEdit(i)} className="px-3 py-1.5 text-xs border rounded-lg hover:bg-gray-50">Sửa</button>
                  <button onClick={() => remove(i)} className="px-3 py-1.5 text-xs text-red-500 border border-red-100 rounded-lg hover:bg-red-50">Xoá</button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
