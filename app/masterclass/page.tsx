import { createPublicClient } from '@/app/lib/supabase/public'
import MasterclassCard, { type MasterclassItem } from '@/components/MasterclassCard'
import AdminOnly from '@/components/AdminOnly'
import { img } from '@/lib/img'

export const revalidate = 60
export const metadata = {
  title: 'Masterclass · Anna Duyên An',
  description: 'Những buổi học với các Giáo sư violin trong hành trình của Anna Duyên An',
}

// Gộp tên giáo sư (bỏ danh xưng) để đếm số người khác nhau
const normalize = (p: string) =>
  p.replace(/^(giáo sư|gs\.?|thầy|cô|prof\.?|dr\.?)\s+/i, '').replace(/christopher/i, 'christophe').trim().toLowerCase()

export default async function MasterclassPage() {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from('masterclasses')
    .select('id,date,professor,event,piece,event_date,images,significance')
    .order('event_date', { ascending: false })
  const items = (data || []) as MasterclassItem[]

  const yearOf = (m: MasterclassItem) => (m.event_date ? new Date(m.event_date).getFullYear() : 0)
  const years = Array.from(new Set(items.map(yearOf))).sort((a, b) => b - a)
  const professors = new Set(items.map(m => normalize(m.professor))).size
  const featured = items[0]

  return (
    <div className="min-h-screen bg-[#fffbf5]">
      {/* Đầu trang */}
      <section className="relative overflow-hidden bg-gray-900 text-white">
        {featured?.images?.[0] && (
          <img src={img(featured.images[0], 1920)} alt="" aria-hidden
            className="absolute inset-0 w-full h-full object-cover opacity-25" style={{ objectPosition: '50% 30%' }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/85 to-gray-900/40" />
        <div className="relative max-w-6xl mx-auto px-6 py-16 lg:py-24">
          <p className="text-amber-400 text-xs tracking-[0.25em] uppercase mb-4">Học hỏi từ đỉnh cao</p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl mb-5" style={{ fontFamily: "'Playfair Display',serif" }}>
            Các lớp <em className="text-amber-400">Masterclass</em>
          </h1>
          <p className="text-white/60 max-w-xl leading-relaxed">
            Những buổi học cùng các Giáo sư violin trong và ngoài nước — mỗi buổi là một bài học mới về kỹ thuật, âm sắc và cảm xúc.
          </p>
          <div className="flex gap-10 mt-10">
            {[[items.length, 'Buổi học'], [professors, 'Giáo sư'], [years.filter(Boolean).length, 'Năm']].map(([n, l]) => (
              <div key={l as string}>
                <div className="text-3xl text-amber-400" style={{ fontFamily: "'Playfair Display',serif" }}>{n}</div>
                <div className="text-[11px] uppercase tracking-widest text-white/40 mt-1">{l}</div>
              </div>
            ))}
          </div>
          <AdminOnly>
            <a href="/admin/masterclass" className="inline-block mt-8 text-xs px-4 py-2 rounded-full border border-white/20 text-white/70 hover:bg-white/10">
              ✏️ Quản lý Masterclass
            </a>
          </AdminOnly>
        </div>
      </section>

      {/* Theo từng năm */}
      <div className="max-w-6xl mx-auto px-6 py-14">
        {items.length === 0 && <p className="text-center text-gray-400 py-20">Chưa có buổi Masterclass nào.</p>}
        {years.map(y => (
          <section key={y} className="mb-14">
            <div className="flex items-baseline gap-4 mb-6">
              <h2 className="text-4xl text-gray-300" style={{ fontFamily: "'Playfair Display',serif" }}>{y || 'Khác'}</h2>
              <span className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-400">{items.filter(m => yearOf(m) === y).length} buổi</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.filter(m => yearOf(m) === y).map(m => <MasterclassCard key={m.id} m={m} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
