import HomeClient from './HomeClient'
import { loadHomeData } from '@/lib/home-data'

// Dữ liệu trang chủ làm mới tối đa mỗi 60 giây
export const revalidate = 60

export default async function HomePage() {
  const data = await loadHomeData()
  return (
    <>
      <div className="border-b border-stone-200 bg-[#fdfaf5] px-4 py-3 dark:border-stone-800 dark:bg-gray-950">
        <form action="/tim-kiem" role="search" className="mx-auto flex max-w-xl items-center gap-2">
          <label htmlFor="home-search" className="sr-only">Tìm kiếm trên website</label>
          <input id="home-search" name="q" type="search" required maxLength={120}
            placeholder="Tìm bài viết, sách và tư liệu…"
            className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-base text-gray-900 focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-200 dark:border-stone-700 dark:bg-gray-900 dark:text-white" />
          <button className="shrink-0 rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-800">Tìm kiếm</button>
        </form>
      </div>
      <HomeClient {...data} lang="vi" />
    </>
  )
}
