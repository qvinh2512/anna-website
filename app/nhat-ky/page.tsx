import { createPublicClient as createClient } from '@/app/lib/supabase/public'
import AdminOnly from '@/components/AdminOnly'
import { visibleTags } from '@/lib/post-layout'
import { img } from '@/lib/img'

function getYouTubeId(url: string) {
  if (!url) return null
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([^&\n?#]+)/)
  return match ? match[1] : null
}

export default async function NhatKyPage() {
  const supabase = createClient()

  const [{ data: settingsData }, { data: posts }] = await Promise.all([
    supabase.from('site_settings').select('key,value'),
    supabase.from('posts').select('*').eq('category_id', 1).eq('status', 'published')
      .order('published_at', { ascending: false }),
  ])
  const s: Record<string, string> = {}
  if (settingsData) settingsData.forEach(d => { s[d.key] = d.value || '' })
  const menuName = s['menu_nhatky'] || 'Nhật Ký'



  return (
    <div style={{backgroundColor:'#fffbf5'}} className="min-h-screen">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-10">
          <p className="text-rose-500 text-xs tracking-widest uppercase mb-2">Hằng ngày</p>
         <h1 className="text-4xl mb-3" style={{fontFamily:"'Playfair Display',serif"}}>
  📖 {menuName}
</h1>
<p className="text-gray-500 text-sm">Những trang nhật ký hằng ngày của Anna — suy nghĩ, cảm xúc và kỷ niệm.</p>
        </div>

        <AdminOnly>
          <div className="mb-8">
            <a href="/admin/bai-viet/moi"
              className="inline-block px-6 py-2.5 bg-rose-500 text-white rounded-full text-sm hover:bg-rose-600 transition-colors">
              + Viết bài mới
            </a>
          </div>
        </AdminOnly>

        {!posts || posts.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <div className="text-6xl mb-4">📖</div>
            <p>Chưa có bài viết nào.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post, idx) => {
              const y = post.published_at ? new Date(post.published_at).getFullYear() : null
              const prevY = idx > 0 && posts[idx - 1].published_at ? new Date(posts[idx - 1].published_at).getFullYear() : null
              const showYear = y !== null && (idx === 0 || y !== prevY)
              const firstImage = post.images?.[0]
              const ytId = post.youtube_url ? getYouTubeId(post.youtube_url) : null
              const thumb = ytId ? `https://img.youtube.com/vi/${ytId}/mqdefault.jpg` : null
              const coverImage = firstImage || thumb

              return (
                <div key={post.id}>
                {showYear && (
                  <h2 className={`text-3xl text-gray-300 ${idx === 0 ? '' : 'pt-6'} mb-4`} style={{fontFamily:"'Playfair Display',serif"}}>{y}</h2>
                )}
                <article className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                  <div className="flex gap-0">

                    {/* Ảnh nhỏ bên trái */}
                    {coverImage && (
                      <div className="flex-shrink-0 w-36 sm:w-48">
                        <img src={img(coverImage, 640)} loading="lazy" alt={post.title}
                          className="w-full h-full object-cover" style={{minHeight:'120px',maxHeight:'160px'}} />
                      </div>
                    )}

                    {/* Nội dung bên phải */}
                    <div className="flex-1 p-5 flex flex-col justify-between min-w-0">
                      <div>
                        {/* Ngày + danh mục */}
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs text-gray-400">
                            {post.published_at ? new Date(post.published_at).toLocaleDateString('vi-VN', {
                              day:'2-digit', month:'2-digit', year:'numeric'
                            }) : ''}
                          </span>
                          {ytId && (
                            <span className="text-xs bg-red-50 text-red-400 px-2 py-0.5 rounded-full">▶ Video</span>
                          )}
                        </div>

                        {/* Tiêu đề */}
                        <h2 className="text-base font-semibold text-gray-900 mb-2 line-clamp-2 leading-snug"
                          style={{fontFamily:"'Playfair Display',serif"}}>
                          {post.title}
                        </h2>

                        {/* Tóm tắt */}
                        {post.excerpt ? (
                          <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed">{post.excerpt}</p>
                        ) : post.content ? (
                          <div className="text-gray-500 text-sm line-clamp-2 leading-relaxed"
                            dangerouslySetInnerHTML={{
                              __html: post.content.replace(/<[^>]+>/g, ' ').slice(0, 120) + '...'
                            }} />
                        ) : null}
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between mt-3">
                        {/* Tags */}
                        <div className="flex flex-wrap gap-1">
                          {visibleTags(post.tags).slice(0,3).map((tag: string, i: number) => (
                            <span key={i} className="text-xs bg-rose-50 text-rose-400 px-2 py-0.5 rounded-full">
                              #{tag}
                            </span>
                          ))}
                        </div>
                        <a href={`/nhat-ky/${post.slug}`}
                          className="text-xs text-rose-400 hover:text-rose-600 transition-colors flex-shrink-0 ml-2">
                          Đọc tiếp →
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
