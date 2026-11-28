// Trang đọc bài — dữ liệu được tải sẵn trên máy chủ và lưu cache, phần hiển thị nằm ở PostView
import { createPublicClient } from '@/app/lib/supabase/public'
import PostView, { type Neighbor } from './PostView'

type Props = { slug: string; backHref: string; backLabel: string }

export default async function PostDetail({ slug, backHref, backLabel }: Props) {
  const supabase = createPublicClient()
  const { data: post } = await supabase.from('posts').select('*').eq('slug', decodeURIComponent(slug)).single()

  if (!post) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-[#fffbf5]">
      <p className="text-gray-400 text-sm">Không tìm thấy bài viết.</p>
      <a href={backHref} className="text-rose-500 text-sm">← {backLabel}</a>
    </div>
  )

  let prev: Neighbor = null, next: Neighbor = null
  if (post.published_at) {
    const base = () => supabase.from('posts').select('title,slug,images')
      .eq('category_id', post.category_id).eq('status', 'published').neq('id', post.id)
    const [older, newer] = await Promise.all([
      base().lt('published_at', post.published_at).order('published_at', { ascending: false }).limit(1),
      base().gt('published_at', post.published_at).order('published_at', { ascending: true }).limit(1),
    ])
    prev = older.data?.[0] || null
    next = newer.data?.[0] || null
  }

  return <PostView post={post} prev={prev} next={next} backHref={backHref} backLabel={backLabel} />
}
