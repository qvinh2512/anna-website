'use client'

import { useEffect, useRef, useState, type TouchEvent } from 'react'

type AlbumPage = {
  year?: string
  title: string
  detail: string
  image?: string
  alt?: string
}

const PAGES: Record<'vi' | 'en', AlbumPage[]> = {
  vi: [
    {
      title: 'Những năm đầu cùng violin',
      detail: 'Từ lần đầu tham gia Slide on Strings đến những sân khấu đầu tiên cùng dàn nhạc.',
    },
    {
      year: '2023',
      title: 'Mùa hè đầu tiên',
      detail: 'Lần đầu tham gia trại hè Slide on Strings. Anna biểu diễn tác phẩm “Danse de l’ours”.',
      image: '/ghi-nhan-sos-2023.jpg',
      alt: 'Anna cùng các bạn trong buổi biểu diễn trại hè Slide on Strings 2023',
    },
    {
      year: '2024',
      title: 'Trở lại Đà Lạt',
      detail: 'Mùa hè thứ hai học tập và biểu diễn cùng dàn nhạc trại hè tại Nhà hát Đà Lạt.',
      image: '/ghi-nhan-sos-2024.jpg',
      alt: 'Dàn nhạc biểu diễn tại Nhà hát Đà Lạt',
    },
    {
      year: '2025',
      title: 'Mùa hè thứ ba',
      detail: 'Được chọn qua vòng xét tuyển bằng video, Anna tiếp tục học tập và sinh hoạt cùng những người bạn yêu nhạc cụ dây.',
      image: '/ghi-nhan-sos-2025.jpg',
      alt: 'Anna tại trại hè Slide on Strings 2025',
    },
  ],
  en: [
    {
      title: 'The early years with violin',
      detail: 'From the first Slide on Strings summer camp to the first orchestral stages.',
    },
    {
      year: '2023',
      title: 'The first summer',
      detail: 'Anna joined Slide on Strings summer camp for the first time and performed “Danse de l’ours”.',
      image: '/ghi-nhan-sos-2023.jpg',
      alt: 'Anna and fellow musicians at the 2023 Slide on Strings summer camp',
    },
    {
      year: '2024',
      title: 'Back to Da Lat',
      detail: 'Her second summer learning and performing with the camp orchestra at Da Lat Opera House.',
      image: '/ghi-nhan-sos-2024.jpg',
      alt: 'The orchestra performing at Da Lat Opera House',
    },
    {
      year: '2025',
      title: 'A third summer',
      detail: 'Selected through a video audition, Anna returned to learn and spend time with fellow string players.',
      image: '/ghi-nhan-sos-2025.jpg',
      alt: 'Anna at the 2025 Slide on Strings summer camp',
    },
  ],
}

export default function ViolinAlbum({ lang }: { lang: 'vi' | 'en' }) {
  const [isMobile, setIsMobile] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [pageIndex, setPageIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)
  const pages = PAGES[lang]
  const pagesPerView = isMobile ? 1 : 2
  const firstPage = Math.floor(pageIndex / pagesPerView) * pagesPerView
  const shownPages = pages.slice(firstPage, firstPage + pagesPerView)
  const canGoBack = firstPage > 0
  const canGoForward = firstPage + pagesPerView < pages.length

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const updateViewport = () => setIsMobile(media.matches)
    updateViewport()
    media.addEventListener('change', updateViewport)
    return () => media.removeEventListener('change', updateViewport)
  }, [])

  const goBack = () => setPageIndex(Math.max(0, firstPage - pagesPerView))
  const goForward = () => setPageIndex(Math.min(pages.length - 1, firstPage + pagesPerView))
  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStartX.current = event.changedTouches[0].clientX
  }
  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return
    const distance = event.changedTouches[0].clientX - touchStartX.current
    if (distance < -40 && canGoForward) goForward()
    if (distance > 40 && canGoBack) goBack()
    touchStartX.current = null
  }

  const labels = lang === 'en'
    ? { kicker: 'A little photo album', hint: 'Swipe to turn the page', open: 'Open album', close: 'Close album', previous: 'Previous pages', next: 'Next pages', page: 'Pages' }
    : { kicker: 'Album nhỏ', hint: 'Vuốt để lật trang', open: 'Mở album', close: 'Đóng album', previous: 'Trang trước', next: 'Trang sau', page: 'Trang' }

  return (
    <section className="mb-16" aria-label={lang === 'en' ? 'The early years with violin album' : 'Album Những năm đầu cùng violin'}>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <p className="text-rose-600 text-xs tracking-[0.2em] uppercase mb-2">{labels.kicker}</p>
          <h2 className="text-2xl lg:text-3xl text-gray-900" style={{ fontFamily: "'Playfair Display',serif" }}>
            {pages[0].title}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          {isOpen && <p className="hidden text-xs text-gray-400 md:block">{labels.hint}</p>}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls={isOpen ? 'violin-album-book' : undefined}
            className="rounded-full bg-rose-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            {isOpen ? labels.close : labels.open}
          </button>
        </div>
      </div>

      {isOpen && (
        <>
          <p className="mb-3 text-xs text-gray-400 md:hidden">{labels.hint}</p>
          <div
            id="violin-album-book"
            className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#e9dfd0] bg-[#f7f0e5] shadow-sm md:grid-cols-2"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {shownPages.map((page, index) => (
              <article
                key={firstPage + index}
                className={`min-h-[390px] p-5 sm:p-7 md:min-h-[470px] ${index === 0 && !isMobile ? 'md:border-r md:border-[#e9dfd0]' : ''}`}
                aria-label={`${labels.page} ${firstPage + index + 1} of ${pages.length}`}
              >
                {page.image ? (
                  <>
                    <div className="h-56 overflow-hidden rounded-lg bg-[#e8dfd3] sm:h-64 md:h-72">
                      <img src={page.image} alt={page.alt || ''} className="h-full w-full object-cover" />
                    </div>
                    <div className="mt-5">
                      <p className="text-xs tracking-[0.18em] text-rose-700">{page.year}</p>
                      <h3 className="mt-1 text-xl text-gray-900" style={{ fontFamily: "'Playfair Display',serif" }}>{page.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-gray-600">{page.detail}</p>
                    </div>
                  </>
                ) : (
                  <div className="flex min-h-[350px] flex-col justify-center rounded-lg border border-[#e9dfd0] px-6 py-10 text-center md:min-h-[420px]">
                    <span className="mb-5 text-4xl" aria-hidden="true">🎻</span>
                    <p className="text-xs tracking-[0.2em] text-rose-700">2023 — 2025</p>
                    <h3 className="mt-3 text-3xl leading-tight text-gray-900 sm:text-4xl" style={{ fontFamily: "'Playfair Display',serif" }}>
                      {lang === 'en' ? 'The first steps' : 'Những bước đầu tiên'}
                    </h3>
                    <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-gray-600">{page.detail}</p>
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              disabled={!canGoBack}
              aria-label={labels.previous}
              className="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← <span className="hidden sm:inline">{labels.previous}</span>
            </button>
            <span className="text-xs text-gray-400" aria-live="polite">
              {labels.page} {firstPage + 1}{shownPages.length > 1 ? `–${firstPage + shownPages.length}` : ''} / {pages.length}
            </span>
            <button
              type="button"
              onClick={goForward}
              disabled={!canGoForward}
              aria-label={labels.next}
              className="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="hidden sm:inline">{labels.next} </span>→
            </button>
          </div>
        </>
      )}
    </section>
  )
}
