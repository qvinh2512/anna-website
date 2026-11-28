import { createPublicClient } from '@/app/lib/supabase/public'
import PageHeader from '@/components/PageHeader'
import VideoPlayer, { type VideoItem } from '@/components/VideoPlayer'
import MasterclassCard, { type MasterclassItem } from '@/components/MasterclassCard'
import AdminOnly from '@/components/AdminOnly'

export const revalidate = 60
export const metadata = { title: 'Âm nhạc · Anna Duyên An' }

export default async function AmNhacPage() {
  const supabase = createPublicClient()
  const [{ data: videos }, { data: mcs }] = await Promise.all([
    supabase.from('videos').select('id,title,youtube_url,category,year').order('sort_order').order('created_at', { ascending: false }),
    supabase.from('masterclasses').select('id,date,professor,event,piece,event_date,images,significance')
      .order('event_date', { ascending: false }).limit(3),
  ])

  return (
    <div className="min-h-screen bg-[#fffbf5]">
      <PageHeader kicker="Violin · Biểu diễn · Masterclass" title="Âm" em="nhạc" color="text-amber-600"
        intro="Những bản nhạc Anna đã biểu diễn, các buổi Masterclass và hành trình học violin tại Nhạc viện."
        aside={
          <AdminOnly>
            <div className="flex gap-2">
              <a href="/admin/video" className="text-xs px-3 py-1.5 border border-gray-200 rounded-full text-gray-500 hover:bg-white">🎬 Quản lý video</a>
              <a href="/admin/masterclass" className="text-xs px-3 py-1.5 border border-gray-200 rounded-full text-gray-500 hover:bg-white">✏️ Masterclass</a>
            </div>
          </AdminOnly>
        } />

      <section className="max-w-6xl mx-auto px-6 py-12">
        <VideoPlayer videos={(videos || []) as VideoItem[]} />
        <div className="mt-10 flex items-center justify-center gap-3 text-sm text-gray-400">
          <span className="h-px w-12 bg-gray-200" />
          <a href="https://www.youtube.com/@AnnaDuyenAn" target="_blank" rel="noopener"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20">
            ▶ Kênh YouTube @AnnaDuyenAn
          </a>
          <span className="h-px w-12 bg-gray-200" />
        </div>
      </section>

      {mcs && mcs.length > 0 && (
        <section className="bg-white border-t border-gray-100">
          <div className="max-w-6xl mx-auto px-6 py-14">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-amber-600 text-xs tracking-[0.25em] uppercase mb-2">Học hỏi từ đỉnh cao</p>
                <h2 className="text-3xl" style={{ fontFamily: "'Playfair Display',serif" }}>Masterclass <em>gần đây</em></h2>
              </div>
              <a href="/masterclass" className="text-sm text-rose-500 hover:underline">Xem tất cả →</a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(mcs as MasterclassItem[]).map(m => <MasterclassCard key={m.id} m={m} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
