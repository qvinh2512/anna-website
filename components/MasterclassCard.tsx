// Thẻ Masterclass có ảnh — dùng chung cho trang Masterclass, trang chủ và trang Âm nhạc
import { img } from '@/lib/img'

export type MasterclassItem = {
  id: string
  date?: string | null
  professor: string
  event?: string | null
  piece?: string | null
  event_date?: string | null
  images?: string[] | null
  significance?: string | null
}

// Ngày của buổi học: ưu tiên ô "Ngày" Anna gõ (dd.mm.yyyy), sau đó mới tới event_date
export function mcTime(m: MasterclassItem): number {
  const x = (m.date || '').match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/)
  if (x) return Date.UTC(+x[3], +x[2] - 1, +x[1])
  return m.event_date ? new Date(m.event_date).getTime() : 0
}
export const mcYear = (m: MasterclassItem) => { const t = mcTime(m); return t ? new Date(t).getUTCFullYear() : 0 }
export const sortMasterclasses = <T extends MasterclassItem>(list: T[]) => [...list].sort((a, b) => mcTime(b) - mcTime(a))

export function mcDate(m: MasterclassItem, lang: 'vi' | 'en' = 'vi') {
  const t = mcTime(m)
  if (t) {
    const d = new Date(t)
    return lang === 'en'
      ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
      : d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).replace(/\//g, '.')
  }
  return m.date || ''
}

export default function MasterclassCard({ m, lang = 'vi', compact = false }: { m: MasterclassItem; lang?: 'vi' | 'en'; compact?: boolean }) {
  const cover = m.images?.[0]
  const subtitle = lang === 'vi' ? (m.piece || m.event) : m.piece
  const count = m.images?.length || 0

  return (
    <a href={`/masterclass/${m.id}`}
      className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className={`relative ${compact ? 'aspect-[16/10]' : 'aspect-[4/3]'} overflow-hidden bg-gradient-to-br from-amber-100 to-rose-100`}>
        {cover
          ? <img src={img(cover, 640)} alt={m.professor} loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" style={{ objectPosition: '50% 30%' }} />
          : <div className="w-full h-full flex items-center justify-center text-5xl opacity-40">🎻</div>}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        <span className="absolute left-3 bottom-3 text-[11px] font-medium tracking-wide text-white bg-black/30 backdrop-blur-sm px-2.5 py-1 rounded-full">
          {mcDate(m, lang)}
        </span>
        {count > 1 && (
          <span className="absolute right-3 bottom-3 text-[11px] text-white/90 bg-black/30 backdrop-blur-sm px-2 py-1 rounded-full">
            📸 {count}
          </span>
        )}
      </div>
      <div className="flex-1 flex flex-col p-5">
        <p className="text-[10px] uppercase tracking-[0.2em] text-amber-600 mb-1.5">Masterclass</p>
        <h3 className="text-lg leading-snug text-gray-900 group-hover:text-rose-600 transition-colors" style={{ fontFamily: "'Playfair Display',serif" }}>
          {m.professor}
        </h3>
        {subtitle && <p className="text-sm text-gray-500 mt-1 line-clamp-1">{subtitle}</p>}
        {!compact && lang === 'vi' && m.significance && (
          <p className="text-sm text-gray-500 italic mt-3 line-clamp-2 border-l-2 border-rose-200 pl-3">
            {m.significance}
          </p>
        )}
        <p className="text-xs text-rose-500 mt-auto pt-4">{lang === 'en' ? 'View details →' : 'Xem chi tiết →'}</p>
      </div>
    </a>
  )
}
