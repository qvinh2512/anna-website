import { createPublicClient } from '@/app/lib/supabase/public'
import LightboxGallery from '@/components/LightboxGallery'
import MasterclassCard, { mcDate, type MasterclassItem } from '@/components/MasterclassCard'
import { img } from '@/lib/img'

export const revalidate = 60
export async function generateStaticParams() { return [] }

const serif = { fontFamily: "'Playfair Display',serif" }

function getYouTubeId(url?: string | null) {
  if (!url) return null
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([^&\n?#]+)/)
  return m ? m[1] : null
}

export default async function MasterclassDetailPage({ params }: { params: { id: string } }) {
  const supabase = createPublicClient()
  const { data: mc } = await supabase.from('masterclasses').select('*').eq('id', params.id).single()

  if (!mc) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-[#fffbf5]">
      <p className="text-gray-400 text-sm">Không tìm thấy buổi Masterclass này.</p>
      <a href="/masterclass" className="text-rose-500 text-sm">← Tất cả Masterclass</a>
    </div>
  )

  // Các buổi khác (để gợi ý đọc tiếp)
  const { data: others } = await supabase
    .from('masterclasses')
    .select('id,date,professor,event,piece,event_date,images,significance')
    .neq('id', mc.id)
    .order('event_date', { ascending: false })
    .limit(12)
  const more = ((others || []) as MasterclassItem[])
    .sort((a, b) => Math.abs(+new Date(a.event_date || 0) - +new Date(mc.event_date || 0)) - Math.abs(+new Date(b.event_date || 0) - +new Date(mc.event_date || 0)))
    .slice(0, 3)

  const images: string[] = mc.images || []
  const cover = images[0]
  const ytId = getYouTubeId(mc.youtube_url)

  return (
    <div className="min-h-screen bg-[#fffbf5]">
      {/* Ảnh lớn đầu trang */}
      <header className="relative h-[62vh] min-h-[380px] overflow-hidden bg-gray-900">
        {cover && <img src={img(cover, 1920)} alt={mc.professor} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 30%' }} />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />
        <div className="absolute inset-x-0 top-0">
          <div className="max-w-4xl mx-auto px-6 pt-6">
            <a href="/masterclass" className="text-sm text-white/70 hover:text-white">← Tất cả Masterclass</a>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0">
          <div className="max-w-4xl mx-auto px-6 pb-10 lg:pb-14">
            <p className="text-amber-300 text-xs tracking-[0.25em] uppercase mb-3">Masterclass · {mcDate(mc)}</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl text-white leading-tight" style={serif}>{mc.professor}</h1>
            {(mc.event || mc.piece) && (
              <div className="flex flex-wrap gap-2 mt-5">
                {mc.event && <span className="text-sm text-white/85 bg-white/10 backdrop-blur px-3.5 py-1.5 rounded-full border border-white/15">{mc.event}</span>}
                {mc.piece && <span className="text-sm text-white/85 bg-white/10 backdrop-blur px-3.5 py-1.5 rounded-full border border-white/15">🎵 {mc.piece}</span>}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-14 space-y-14">
        {/* Cảm nhận của Anna — trích dẫn lớn */}
        {mc.significance && (
          <section className="text-center max-w-2xl mx-auto">
            <span className="block text-6xl leading-none text-rose-200" style={serif}>“</span>
            <p className="text-xl sm:text-2xl leading-relaxed text-gray-700 italic -mt-4 whitespace-pre-line" style={serif}>{mc.significance}</p>
            <p className="mt-5 text-xs uppercase tracking-[0.25em] text-rose-500">Cảm nhận của Anna</p>
          </section>
        )}

        {/* Giới thiệu giáo sư */}
        {mc.professor_bio && (
          <section className="grid sm:grid-cols-[180px_1fr] gap-6 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-amber-600 mb-2">Về Giáo sư</p>
              <p className="text-lg text-gray-900 leading-snug" style={serif}>{mc.professor}</p>
            </div>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line text-justify">{mc.professor_bio}</p>
          </section>
        )}

        {ytId && (
          <section>
            <div className="relative w-full rounded-2xl overflow-hidden shadow-xl bg-black" style={{ paddingTop: '56.25%' }}>
              <iframe className="absolute inset-0 w-full h-full" src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0`} title={mc.professor} allowFullScreen />
            </div>
          </section>
        )}

        {images.length > 0 && (
          <section>
            <div className="flex items-center gap-4 mb-6">
              <span className="h-px flex-1 bg-gray-200" />
              <h2 className="text-sm uppercase tracking-[0.2em] text-gray-400">Khoảnh khắc buổi học</h2>
              <span className="h-px flex-1 bg-gray-200" />
            </div>
            <LightboxGallery images={images} />
          </section>
        )}
      </div>

      {/* Các buổi khác */}
      {more.length > 0 && (
        <section className="bg-white border-t border-gray-100">
          <div className="max-w-6xl mx-auto px-6 py-14">
            <div className="flex items-end justify-between mb-8">
              <h2 className="text-2xl lg:text-3xl" style={serif}>Các buổi <em>khác</em></h2>
              <a href="/masterclass" className="text-sm text-rose-500 hover:underline">Xem tất cả →</a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {more.map(m => <MasterclassCard key={m.id} m={m} compact />)}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
