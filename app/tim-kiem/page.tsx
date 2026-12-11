import Link from 'next/link'
import { createPublicClient } from '@/app/lib/supabase/public'

export const metadata = { title: 'Tìm kiếm · Anna Duyên An' }

type Entry = { title: string; description: string; href: string; kind: string }
type Props = { searchParams?: { q?: string | string[] } }
const categories: Record<number, [string, string]> = {
  1: ['nhat-ky', 'Nhật ký'],
  3: ['nghe-thuat', 'Nghệ thuật'],
  4: ['hoc-thuat', 'Học thuật'],
  6: ['xa-hoi', 'Xã hội'],
}
const sections: Entry[] = [
  ...Object.values(categories).map(([path, title]) => ({ title, href: '/' + path, description: '', kind: 'Chuyên mục' })),
  { title: 'Âm nhạc', href: '/am-nhac', description: 'Violin, piano và biểu diễn', kind: 'Chuyên mục' },
  { title: 'Masterclass', href: '/masterclass', description: 'Lớp học và trại hè âm nhạc', kind: 'Chuyên mục' },
  { title: 'Bạn bè', href: '/ban-be', description: '', kind: 'Chuyên mục' },
  { title: 'Ghi nhận', href: '/ghi-nhan', description: 'Album Hành trình của Anna, thành tích và biểu diễn', kind: 'Chuyên mục' },
  { title: 'Tư liệu', href: '/tu-lieu', description: 'Sách và tài liệu âm nhạc', kind: 'Chuyên mục' },
  {
    title: 'Hành trình 70 năm Nhạc viện TP. Hồ Chí Minh',
    href: '/hanh-trinh-70-nam-nhac-vien-tphcm.html',
    description: 'Sách lật 21 trang, tư liệu từ năm 1956 đến 2026.',
    kind: 'Sách lật',
  },
]

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

function extras(raw: unknown): Entry[] {
  if (typeof raw !== 'string') return []
  try {
    const items: unknown = JSON.parse(raw)
    if (!Array.isArray(items)) return []
    return items.flatMap(item => {
      if (!item || typeof item.title !== 'string' || typeof item.url !== 'string') return []
      const href = item.url
      if (!/^\/(?![\/\\])/.test(href) && !/^https:\/\//i.test(href)) return []
      return [{
        title: item.title, href, kind: typeof item.kind === 'string' ? item.kind : 'Tư liệu',
        description: typeof item.description === 'string' ? item.description : '',
      }]
    })
  } catch { return [] }
}

export default async function SearchPage({ searchParams }: Props) {
  const raw = searchParams?.q
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 120) ?? ''
  const phrase = normalize(query)
  let results: Entry[] = []
  let partial = false
  if (phrase) {
    const client = createPublicClient()
    const [posts, resources] = await Promise.all([
      client.from('posts').select('title,slug,excerpt,category_id').eq('status', 'published')
        .in('category_id', Object.keys(categories).map(Number)).order('created_at', { ascending: false }).limit(1000),
      client.from('site_settings').select('value').eq('key', 'anna_resources_v1').maybeSingle(),
    ])
    partial = Boolean(posts.error || resources.error)
    const articles: Entry[] = (posts.data ?? []).flatMap(post => {
      const category = categories[post.category_id]
      if (!category || !post.slug || !post.title) return []
      return [{
        title: post.title, description: post.excerpt ?? '', kind: category[1],
        href: '/' + category[0] + '/' + encodeURIComponent(post.slug),
      }]
    })
    const terms = phrase.split(' ')
    results = [...sections, ...extras(resources.data?.value), ...articles]
      .flatMap(entry => {
        const title = normalize(entry.title)
        const all = normalize([entry.title, entry.description, entry.kind].join(' '))
        if (!terms.every(term => all.includes(term))) return []
        return [{ entry, rank: title === phrase ? 4 : title.includes(phrase) ? 3 : terms.every(term => title.includes(term)) ? 2 : 1 }]
      })
      .sort((a, b) => b.rank - a.rank).slice(0, 40).map(result => result.entry)
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-semibold sm:text-4xl">Tìm kiếm</h1>
      <form action="/tim-kiem" role="search" className="mt-5 flex gap-2">
        <label className="sr-only" htmlFor="result-query">Từ khóa</label>
        <input id="result-query" name="q" type="search" defaultValue={query} maxLength={120} required
          className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2 text-base dark:border-stone-700 dark:bg-gray-900" />
        <button className="shrink-0 rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold text-white">Tìm kiếm</button>
      </form>
      {phrase && <p className="mt-6 text-sm text-gray-600 dark:text-gray-300">{results.length ? `${results.length} kết quả cho “${query}”` : `Chưa tìm thấy kết quả cho “${query}”.`}</p>}
      {partial && <p className="mt-2 text-sm">Một phần dữ liệu tìm kiếm tạm thời chưa tải được.</p>}
      <ul className="mt-4 divide-y divide-stone-200 dark:divide-stone-800">
        {results.map((result, index) => (
          <li key={result.href + ':' + index} className="py-4">
            <p className="text-xs font-medium text-rose-700 dark:text-rose-300">{result.kind}</p>
            <Link href={result.href} className="mt-1 block text-lg font-semibold underline-offset-4 hover:underline">{result.title}</Link>
            {result.description && <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{result.description}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
