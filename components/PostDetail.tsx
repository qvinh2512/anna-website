'use client'
import { useEffect, useState } from 'react'
import { createClient } from '../app/lib/supabase/client'
import LightboxGallery from './LightboxGallery'
import { getLayout, visibleTags } from '@/lib/post-layout'

function getYouTubeId(url: string) {
  if (!url) return null
  const match = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([^&\n?#]+)/)
  return match ? match[1] : null
}

const CAT_NAME: Record<number, string> = { 1: 'Nhật ký', 2: 'Âm nhạc', 3: 'Nghệ thuật', 4: 'Học thuật', 5: 'Bạn bè', 6: 'Xã hội' }
const serif = { fontFamily: "'Playfair Display',serif" }

type Props = { slug: string; backHref: string; backLabel: string }
type Neighbor = { title: string; slug: string; images?: string[] | null } | null

export default function PostDetail({ slug, backHref, backLabel }: Props) {
  const supabase = createClient()
  const [post, setPost] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [prev, setPrev] = useState<Neighbor>(null)
  const [next, setNext] = useState<Neighbor>(null)
  useEffect(() => {
    supabase.from('posts').select('*').eq('slug', slug).single()
      .then(async ({ data }) => {
        setPost(data); setLoading(false)
        if (!data?.published_at) return
        const base = () => supabase.from('posts').select('title,slug,images')
          .eq('category_id', data.category_id).eq('status', 'published').neq('id', data.id)
        const [older, newer] = await Promise.all([
          base().lt('published_at', data.published_at).order('published_at', { ascending: false }).limit(1),
          base().gt('published_at', data.published_at).order('published_at', { ascending: true }).limit(1),
        ])
        setPrev(older.data?.[0] || null)
        setNext(newer.data?.[0] || null)
      })
  }, [slug])

  if (loading) return (
    <div className="min-h-screen bg-[#fffbf5]">
      <div className="max-w-3xl mx-auto px-6 py-16 space-y-4 animate-pulse">
        <div className="h-4 w-32 bg-gray-200 rounded" /><div className="h-10 w-3/4 bg-gray-200 rounded" />
        <div className="h-72 bg-gray-200 rounded-2xl" />
      </div>
    </div>
  )

  if (!post) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#fffbf5]">
      <p className="text-gray-400 text-sm">Không tìm thấy bài viết.</p>
      <a href={backHref} className="text-rose-500 text-sm">← {backLabel}</a>
    </div>
  )

  return <PostView post={post} prev={prev} next={next} backHref={backHref} backLabel={backLabel} />
}

export function PostView({ post, prev, next, backHref, backLabel }: { post: any; prev: Neighbor; next: Neighbor; backHref: string; backLabel: string }) {
  const [progress, setProgress] = useState(0)
  const [copied, setCopied] = useState(false)

  // Thanh tiến độ đọc
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      setProgress(max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const layout = getLayout(post.tags)
  const tags = visibleTags(post.tags)
  const images: string[] = post.images || []
  const cover = layout !== 'minimal' && layout !== 'gallery' ? images[0] : undefined
  const albumImages = cover ? images.slice(1) : images
  const ytId = post.youtube_url ? getYouTubeId(post.youtube_url) : null
  const dateText = post.published_at
    ? new Date(post.published_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : ''
  const plain = (post.content || '').replace(/<[^>]+>/g, ' ')
  const minutes = Math.max(1, Math.round(plain.trim().split(/\s+/).filter(Boolean).length / 200))
  const category = CAT_NAME[post.category_id] || backLabel

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) { await navigator.share({ title: post.title, url }); return }
      await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000)
    } catch { /* người dùng hủy */ }
  }

  // Dòng thông tin: chuyên mục · ngày · thời gian đọc
  const Meta = ({ light = false }: { light?: boolean }) => (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-wide ${light ? 'text-white/80' : 'text-gray-500'}`}>
      <a href={backHref} className={`uppercase font-semibold tracking-[0.18em] ${light ? 'text-rose-300' : 'text-rose-500'} hover:underline`}>{category}</a>
      {dateText && <><span className="opacity-40">•</span><span>{dateText}</span></>}
      {post.content && <><span className="opacity-40">•</span><span>{minutes} phút đọc</span></>}
    </div>
  )

  const Title = ({ light = false, size = 'text-3xl sm:text-4xl lg:text-5xl' }: { light?: boolean; size?: string }) => (
    <h1 className={`${size} leading-[1.15] ${light ? 'text-white' : 'text-gray-900'} mt-4 mb-5`} style={serif}>{post.title}</h1>
  )

  const Excerpt = ({ light = false }: { light?: boolean }) => post.excerpt ? (
    <p className={`text-lg leading-relaxed ${light ? 'text-white/80' : 'text-gray-500'} italic`} style={serif}>{post.excerpt}</p>
  ) : null

  // ===== PHẦN ĐẦU BÀI THEO BỐ CỤC =====
  let header: React.ReactNode
  if (layout === 'magazine' && cover) {
    header = (
      <header className="relative h-[78vh] min-h-[420px] -mt-px overflow-hidden bg-gray-900">
        <img src={cover} alt={post.title} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 25%' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="max-w-3xl mx-auto px-6 pb-12 lg:pb-16">
            <Meta light /><Title light size="text-4xl sm:text-5xl lg:text-6xl" /><Excerpt light />
          </div>
        </div>
      </header>
    )
  } else if (layout === 'split' && cover) {
    header = (
      <header className="grid lg:grid-cols-2 bg-white border-b border-gray-100">
        <div className="relative h-[55vh] lg:h-auto lg:min-h-[70vh] order-first">
          <img src={cover} alt={post.title} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 25%' }} />
        </div>
        <div className="flex flex-col justify-center px-6 sm:px-10 lg:px-14 py-10 lg:py-16">
          <Meta /><Title /><Excerpt />
        </div>
      </header>
    )
  } else if (layout === 'gallery') {
    header = (
      <header className="max-w-5xl mx-auto px-6 pt-12 pb-6 text-center">
        <div className="flex justify-center"><Meta /></div>
        <Title /><div className="max-w-2xl mx-auto"><Excerpt /></div>
      </header>
    )
  } else {
    // Cổ điển & Tối giản
    header = (
      <header className={`max-w-3xl mx-auto px-6 pt-12 ${layout === 'minimal' ? 'pb-4' : 'pb-8'} text-center`}>
        <div className="flex justify-center"><Meta /></div>
        <Title /><div className="max-w-2xl mx-auto"><Excerpt /></div>
        {cover && (
          <figure className="mt-10 -mx-6 sm:mx-0">
            <img src={cover} alt={post.title} className="w-full max-h-[75vh] object-cover sm:rounded-2xl shadow-xl shadow-black/10" />
          </figure>
        )}
      </header>
    )
  }

  return (
    <div className="min-h-screen bg-[#fffbf5]">
      {/* Thanh tiến độ đọc */}
      <div className="fixed top-16 left-0 right-0 h-0.5 z-40 pointer-events-none">
        <div className="h-full bg-gradient-to-r from-rose-400 to-amber-400 transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>

      {!(layout === 'magazine' && cover) && !(layout === 'split' && cover) && (
        <div className="max-w-3xl mx-auto px-6 pt-6">
          <a href={backHref} className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-rose-500 transition-colors">← {backLabel}</a>
        </div>
      )}

      {header}

      {/* Album ảnh — đưa lên trước nội dung */}
      {layout === 'gallery' && albumImages.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-10">
          <LightboxGallery images={albumImages} />
        </section>
      )}

      <article className="max-w-2xl mx-auto px-6 py-10">
        {post.content && (
          <div className={`post-content ${layout === 'classic' || layout === 'magazine' || layout === 'split' ? 'dropcap' : ''}`}
            dangerouslySetInnerHTML={{ __html: post.content }} />
        )}

        {ytId && (
          <div className="my-10">
            <div className="relative w-full rounded-2xl overflow-hidden shadow-xl bg-black" style={{ paddingTop: '56.25%' }}>
              <iframe className="absolute inset-0 w-full h-full" src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0`} title={post.title} allowFullScreen />
            </div>
          </div>
        )}
      </article>

      {layout !== 'gallery' && albumImages.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-6">
          <div className="flex items-center gap-4 mb-5">
            <span className="h-px flex-1 bg-gray-200" />
            <h2 className="text-sm uppercase tracking-[0.2em] text-gray-400">Hình ảnh</h2>
            <span className="h-px flex-1 bg-gray-200" />
          </div>
          <LightboxGallery images={albumImages} />
        </section>
      )}

      {/* Tags + chia sẻ */}
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-gray-100 py-5">
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, i) => (
              <span key={i} className="text-xs bg-white border border-gray-200 text-gray-500 px-3 py-1 rounded-full">#{tag}</span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={share} className="text-xs px-3.5 py-1.5 rounded-full border border-gray-200 bg-white text-gray-600 hover:border-rose-300 hover:text-rose-500 transition-colors">
              {copied ? '✓ Đã sao chép link' : '🔗 Chia sẻ'}
            </button>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://www.annaduyenan.info${backHref}/${post.slug}`)}`}
              target="_blank" rel="noopener"
              className="text-xs px-3.5 py-1.5 rounded-full border border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-colors">
              Facebook
            </a>
          </div>
        </div>
      </div>

      {/* Bài trước / bài sau */}
      {(prev || next) && (
        <nav className="max-w-4xl mx-auto px-6 pb-16 grid sm:grid-cols-2 gap-4">
          {[{ p: next, label: '← Bài mới hơn', align: 'text-left' }, { p: prev, label: 'Bài trước đó →', align: 'sm:text-right' }].map(({ p, label, align }, i) =>
            p ? (
              <a key={i} href={`${backHref}/${p.slug}`}
                className={`group flex ${i === 1 ? 'sm:flex-row-reverse' : ''} items-center gap-4 bg-white rounded-2xl border border-gray-100 p-3 hover:shadow-lg transition-shadow`}>
                {p.images?.[0]
                  ? <img src={p.images[0]} alt="" className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
                  : <div className="w-20 h-20 rounded-xl bg-rose-50 flex-shrink-0" />}
                <div className={`min-w-0 ${align}`}>
                  <p className="text-[11px] uppercase tracking-widest text-gray-400 mb-1">{label}</p>
                  <p className="text-gray-800 group-hover:text-rose-600 transition-colors line-clamp-2 leading-snug" style={serif}>{p.title}</p>
                </div>
              </a>
            ) : <div key={i} className="hidden sm:block" />
          )}
        </nav>
      )}

      <div className="text-center pb-16">
        <a href={backHref} className="inline-flex items-center gap-2 text-sm text-rose-500 hover:text-rose-600">← Xem tất cả {backLabel}</a>
      </div>
    </div>
  )
}
