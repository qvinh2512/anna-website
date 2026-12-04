'use client'
// Album "Hành trình của Anna" — sách lật trang mềm.
// Kéo góc / vuốt trang, bấm ← →, hoặc phím mũi tên. Nội dung sửa ở Admin → Album hành trình.

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { DEFAULT_VIOLIN_ALBUM, type ViolinAlbumContent } from '@/lib/violin-album'
import type { AlbumBookHandle } from '@/components/AlbumBook'

const AlbumBook = dynamic(() => import('@/components/AlbumBook'), {
  ssr: false,
  loading: () => <div className="mx-auto h-[480px] max-w-md animate-pulse rounded-lg bg-[#f1e8da]" />,
})

export default function ViolinAlbum({ lang, album = DEFAULT_VIOLIN_ALBUM }: { lang: 'vi' | 'en'; album?: ViolinAlbumContent }) {
  const [isOpen, setIsOpen] = useState(false)
  const [pos, setPos] = useState({ index: 0, total: 0 })
  const api = useRef<AlbumBookHandle | null>(null)
  const wrap = useRef<HTMLDivElement>(null)

  const pages = album.pages
  const albumTitle = lang === 'en' ? album.titleEn || album.title : album.title
  const coverImage = pages.find(p => p.image)?.image
  // Đổi nội dung (ví dụ khi xem trước trong admin) thì dựng lại cuốn sách
  const bookKey = JSON.stringify(pages.map(p => [p.id, p.title, p.image, p.detail, p.year, p.kind]))

  const labels = lang === 'en'
    ? { kicker: 'Photo album', hint: 'Drag a page corner or swipe to turn', open: 'Open album', close: 'Close album', previous: 'Previous page', next: 'Next page' }
    : { kicker: 'Album ảnh', hint: 'Kéo góc trang hoặc vuốt để lật', open: 'Mở album', close: 'Đóng album', previous: 'Trang trước', next: 'Trang sau' }

  useEffect(() => { setPos({ index: 0, total: 0 }) }, [bookKey])

  const open = () => {
    setIsOpen(true)
    setTimeout(() => wrap.current?.focus({ preventScroll: true }), 100)
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); api.current?.next() }
    if (e.key === 'ArrowLeft') { e.preventDefault(); api.current?.prev() }
  }
  const atStart = pos.index === 0
  const atEnd = pos.total > 0 && pos.index >= pos.total - 1

  return (
    <section className="mb-16" aria-label={albumTitle}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-rose-600">{labels.kicker}</p>
          <h2 className="text-2xl text-gray-900 lg:text-3xl" style={{ fontFamily: "'Playfair Display',serif" }}>{albumTitle}</h2>
        </div>
        <button
          type="button"
          onClick={() => (isOpen ? setIsOpen(false) : open())}
          aria-expanded={isOpen}
          className="rounded-full bg-rose-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-rose-700"
        >
          {isOpen ? labels.close : labels.open}
        </button>
      </div>

      {!isOpen && (
        <button type="button" onClick={open}
          className="group relative mx-auto block h-72 w-full max-w-[260px] overflow-hidden rounded-r-xl rounded-l-sm bg-[#5b2333] text-left shadow-[6px_8px_24px_rgba(60,20,30,.35)] transition-transform duration-500 hover:-rotate-1 hover:scale-[1.02]"
          style={{ backgroundImage: 'linear-gradient(to right, rgba(0,0,0,.35), rgba(0,0,0,0) 8%, rgba(255,255,255,.06) 9%, rgba(0,0,0,0) 12%)' }}>
          {coverImage && <img src={coverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity" />}
          <div className="relative flex h-full flex-col justify-end p-7 pl-9">
            <span className="mb-3 text-3xl">🎻</span>
            <p className="text-2xl leading-tight text-[#f6e6c8]" style={{ fontFamily: "'Playfair Display',serif" }}>{albumTitle}</p>
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[#f6e6c8]/70">{labels.open} →</p>
          </div>
        </button>
      )}

      {isOpen && (
        <div>
          <p className="mb-3 text-center text-xs text-gray-400">{labels.hint}</p>
          <div ref={wrap} tabIndex={0} onKeyDown={onKey} className="mx-auto max-w-4xl outline-none [&_.stf__parent]:mx-auto">
            <AlbumBook
              key={bookKey}
              apiRef={api}
              pages={pages}
              lang={lang}
              title={albumTitle}
              coverImage={coverImage}
              onFlip={(index, total) => setPos({ index, total })}
            />
          </div>

          <div className="mx-auto mt-5 flex max-w-md items-center justify-between">
            <button type="button" onClick={() => api.current?.prev()} disabled={atStart}
              className="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 transition hover:bg-white disabled:opacity-40">
              ← {labels.previous}
            </button>
            <button type="button" onClick={() => api.current?.next()} disabled={atEnd}
              className="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 transition hover:bg-white disabled:opacity-40">
              {labels.next} →
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
