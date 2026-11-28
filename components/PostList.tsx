import { createPublicClient as createClient } from '@/app/lib/supabase/public'
import AdminOnly from '@/components/AdminOnly'
import PageHeader from '@/components/PageHeader'
import Link from 'next/link'
import { visibleTags } from '@/lib/post-layout'
import { img } from '@/lib/img'

function getYouTubeId(url: string) {
  if (!url) return null
  const match = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([^&\n?#]+)/)
  return match ? match[1] : null
}

// Màu nhấn theo chuyên mục (viết đầy đủ tên lớp để Tailwind giữ lại)
const ACCENT: Record<string, { text: string; soft: string }> = {
  rose:    { text: 'text-rose-500',    soft: 'bg-rose-50 text-rose-600' },
  emerald: { text: 'text-emerald-600', soft: 'bg-emerald-50 text-emerald-700' },
  blue:    { text: 'text-blue-600',    soft: 'bg-blue-50 text-blue-700' },
  violet:  { text: 'text-violet-600',  soft: 'bg-violet-50 text-violet-700' },
  amber:   { text: 'text-amber-600',   soft: 'bg-amber-50 text-amber-700' },
}

type Props = {
  categoryId: number
  basePath: string
  title: string
  emoji: string
  subtitle: string
  color: string
  settingKey?: string
  kicker?: string
}

const fmt = (d?: string | null) => d ? new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''
const summary = (p: any, n = 160) => p.excerpt || (p.content ? p.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) + '…' : '')
const coverOf = (p: any) => {
  const yt = p.youtube_url ? getYouTubeId(p.youtube_url) : null
  return p.images?.[0] || (yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : null)
}

export default async function PostList({ categoryId, basePath, title, emoji, subtitle, color, settingKey, kicker }: Props) {
  const supabase = createClient()

  const [{ data: settingsData }, { data: posts }] = await Promise.all([
    supabase.from('site_settings').select('key,value'),
    supabase.from('posts').select('*').eq('category_id', categoryId).eq('status', 'published')
      .order('published_at', { ascending: false }),
  ])
  const s: Record<string, string> = {}
  if (settingsData) settingsData.forEach(d => { s[d.key] = d.value || '' })
  const displayTitle = settingKey ? (s[settingKey] || title) : title
  const a = ACCENT[color] || ACCENT.rose
  const list = posts || []
  const [first, ...rest] = list
  const yearOf = (p: any) => (p.published_at ? new Date(p.published_at).getFullYear() : 0)
  const years = Array.from(new Set(rest.map(yearOf))).sort((x, y) => y - x)

  // Tách tiêu đề thành 2 phần để chữ sau in nghiêng (ví dụ "Nghệ" + "thuật")
  const words = displayTitle.trim().split(/\s+/)
  const head = words.length > 1 ? words.slice(0, -1).join(' ') : displayTitle
  const tail = words.length > 1 ? words[words.length - 1].toLowerCase() : undefined

  return (
    <div className="min-h-screen bg-[#fffbf5]">
      <PageHeader kicker={kicker || 'Bài viết'} title={head} em={tail} intro={subtitle} color={a.text}
        aside={
          <div className="flex items-center gap-3">
            {list.length > 0 && <span className="text-sm text-gray-400">{list.length} bài viết</span>}
            <AdminOnly>
              <a href="/admin/bai-viet/moi" className="text-xs px-4 py-2 bg-gray-900 text-white rounded-full hover:bg-gray-700 transition-colors">+ Viết bài mới</a>
            </AdminOnly>
          </div>
        } />

      <div className="max-w-6xl mx-auto px-6 py-12">
        {!first ? (
          <div className="text-center py-24 max-w-md mx-auto">
            <div className="w-20 h-20 mx-auto rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center text-4xl mb-6">{emoji}</div>
            <h2 className="text-2xl text-gray-800 mb-2" style={{ fontFamily: "'Playfair Display',serif" }}>Trang này đang được chuẩn bị</h2>
            <p className="text-gray-400 text-sm leading-relaxed">Anna sẽ sớm chia sẻ những câu chuyện đầu tiên ở đây. Trong lúc chờ, bạn ghé xem các chuyên mục khác nhé.</p>
            <div className="flex justify-center gap-3 mt-6 text-sm">
              <a href="/nhat-ky" className="px-4 py-2 rounded-full border border-gray-200 bg-white hover:border-gray-400">Nhật ký</a>
              <a href="/am-nhac" className="px-4 py-2 rounded-full border border-gray-200 bg-white hover:border-gray-400">Âm nhạc</a>
              <a href="/masterclass" className="px-4 py-2 rounded-full border border-gray-200 bg-white hover:border-gray-400">Masterclass</a>
            </div>
          </div>
        ) : (
          <>
            {/* Bài mới nhất — thẻ lớn */}
            <Link href={`/${basePath}/${first.slug}`}
              className="group grid md:grid-cols-[1.25fr_1fr] bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-shadow mb-14">
              <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[340px] bg-gray-100 overflow-hidden">
                {coverOf(first)
                  ? <img src={img(coverOf(first), 1200)} alt={first.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  : <div className="absolute inset-0 flex items-center justify-center text-6xl opacity-30">{emoji}</div>}
              </div>
              <div className="p-7 lg:p-10 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-xs mb-4">
                  <span className={`px-2.5 py-1 rounded-full font-medium ${a.soft}`}>Mới nhất</span>
                  <span className="text-gray-400">{fmt(first.published_at)}</span>
                </div>
                <h2 className="text-2xl lg:text-3xl text-gray-900 leading-snug group-hover:text-rose-600 transition-colors" style={{ fontFamily: "'Playfair Display',serif" }}>
                  {first.title}
                </h2>
                <p className="text-gray-500 mt-4 leading-relaxed line-clamp-4">{summary(first, 240)}</p>
                <span className={`text-sm mt-6 ${a.text}`}>Đọc bài →</span>
              </div>
            </Link>

            {/* Các bài còn lại theo năm */}
            {years.map(y => (
              <section key={y} className="mb-12">
                <div className="flex items-baseline gap-4 mb-6">
                  <h2 className="text-4xl text-gray-300" style={{ fontFamily: "'Playfair Display',serif" }}>{y || ''}</h2>
                  <span className="h-px flex-1 bg-gray-200" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rest.filter(p => yearOf(p) === y).map(post => {
                    const cover = coverOf(post)
                    return (
                      <Link key={post.id} href={`/${basePath}/${post.slug}`}
                        className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                        <div className="aspect-[16/10] bg-gray-100 overflow-hidden">
                          {cover
                            ? <img src={img(cover, 640)} loading="lazy" alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            : <div className="w-full h-full flex items-center justify-center text-4xl opacity-30">{emoji}</div>}
                        </div>
                        <div className="p-5 flex-1 flex flex-col">
                          <p className="text-xs text-gray-400 mb-2">{fmt(post.published_at)}</p>
                          <h3 className="text-lg text-gray-900 leading-snug line-clamp-2 group-hover:text-rose-600 transition-colors" style={{ fontFamily: "'Playfair Display',serif" }}>{post.title}</h3>
                          <p className="text-sm text-gray-500 mt-2 line-clamp-2">{summary(post)}</p>
                          <div className="flex flex-wrap gap-1.5 mt-auto pt-4">
                            {visibleTags(post.tags).slice(0, 3).map((tag: string, i: number) => (
                              <span key={i} className="text-[11px] text-gray-400">#{tag}</span>
                            ))}
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </section>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
