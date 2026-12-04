'use client'
// Album lật trang lồng trong bài viết: mỗi ảnh của bài là một trang sách.
import dynamic from 'next/dynamic'
import { memo, useMemo, useRef, useState } from 'react'
import type { AlbumBookHandle } from '@/components/AlbumBook'
import type { ViolinAlbumPage } from '@/lib/violin-album'
import LightboxGallery from './LightboxGallery'
import { img } from '@/lib/img'

const AlbumBook = dynamic(() => import('@/components/AlbumBook'), {
  ssr: false,
  loading: () => <div className="mx-auto h-[480px] max-w-md animate-pulse rounded-lg bg-[#f1e8da]" />,
})

function PostAlbum({ images, title, date }: { images: string[]; title: string; date?: string }) {
  const api = useRef<AlbumBookHandle | null>(null)
  const [pos, setPos] = useState({ index: 0, total: 0 })
  const [showGrid, setShowGrid] = useState(false)

  const pages: ViolinAlbumPage[] = useMemo(() => images.map((src, i) => ({
    id: `p${i}`, kind: 'story' as const, year: '', title: '', titleEn: '', detail: '', detailEn: '',
    image: img(src, 1200), alt: `${title} — ảnh ${i + 1}`, altEn: '',
  })), [images.join('|'), title])
  const atStart = pos.index === 0
  const atEnd = pos.total > 0 && pos.index >= pos.total - 1

  return (
    <div>
      <p className="mb-3 text-center text-xs text-gray-400">Kéo góc trang hoặc vuốt để lật · {images.length} ảnh</p>
      <div tabIndex={0} className="mx-auto max-w-4xl outline-none"
        onKeyDown={e => {
          if (e.key === 'ArrowRight') { e.preventDefault(); api.current?.next() }
          if (e.key === 'ArrowLeft') { e.preventDefault(); api.current?.prev() }
        }}>
        <AlbumBook
          apiRef={api}
          pages={pages}
          lang="vi"
          title={title}
          subtitle={date || 'Anna Duyên An'}
          coverImage={pages[0]?.image}
          onFlip={(index, total) => setPos({ index, total })}
        />
      </div>
      <div className="mx-auto mt-5 flex max-w-md items-center justify-between gap-2">
        <button type="button" onClick={() => api.current?.prev()} disabled={atStart}
          className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 transition hover:border-rose-300 disabled:opacity-40">← Trang trước</button>
        <button type="button" onClick={() => setShowGrid(s => !s)}
          className="text-xs text-gray-400 underline-offset-4 hover:text-rose-500 hover:underline">
          {showGrid ? 'Ẩn lưới ảnh' : 'Xem tất cả ảnh'}
        </button>
        <button type="button" onClick={() => api.current?.next()} disabled={atEnd}
          className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 transition hover:border-rose-300 disabled:opacity-40">Trang sau →</button>
      </div>
      {showGrid && <div className="mt-8"><LightboxGallery images={images} /></div>}
    </div>
  )
}

// Không vẽ lại khi trang bài viết cập nhật (ví dụ thanh tiến độ lúc cuộn) — tránh sách bị lật về đầu
export default memo(PostAlbum, (a, b) => a.title === b.title && a.date === b.date && a.images.join('|') === b.images.join('|'))
