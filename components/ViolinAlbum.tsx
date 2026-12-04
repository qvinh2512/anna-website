'use client'

import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { DEFAULT_VIOLIN_ALBUM, type ViolinAlbumContent } from '@/lib/violin-album'

export default function ViolinAlbum({ lang, album = DEFAULT_VIOLIN_ALBUM }: { lang: 'vi' | 'en'; album?: ViolinAlbumContent }) {
  const [isMobile, setIsMobile] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [pageIndex, setPageIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)
  const pages = album.pages
  const pagesPerView = isMobile ? 1 : 2
  const firstPage = Math.floor(pageIndex / pagesPerView) * pagesPerView
  const shownPages = pages.slice(firstPage, firstPage + pagesPerView)
  const canGoBack = firstPage > 0
  const canGoForward = firstPage + pagesPerView < pages.length
  const albumTitle = lang === 'en' ? album.titleEn || album.title : album.title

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
    <section className="mb-16" aria-label={lang === 'en' ? `${albumTitle} album` : `Album ${albumTitle}`}>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <p className="text-rose-600 text-xs tracking-[0.2em] uppercase mb-2">{labels.kicker}</p>
          <h2 className="text-2xl lg:text-3xl text-gray-900" style={{ fontFamily: "'Playfair Display',serif" }}>
            {albumTitle}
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
                key={page.id}
                className={`min-h-[390px] p-5 sm:p-7 md:min-h-[470px] ${index === 0 && !isMobile ? 'md:border-r md:border-[#e9dfd0]' : ''}`}
                aria-label={`${labels.page} ${firstPage + index + 1} of ${pages.length}`}
              >
                {page.kind === 'story' && page.image ? (
                  <>
                    <div className="h-56 overflow-hidden rounded-lg bg-[#e8dfd3] sm:h-64 md:h-72">
                      <img
                        src={page.image}
                        alt={lang === 'en' ? page.altEn || page.titleEn || page.title : page.alt || page.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="mt-5">
                      {page.year && <p className="text-xs tracking-[0.18em] text-rose-700">{page.year}</p>}
                      <h3 className="mt-1 text-xl text-gray-900" style={{ fontFamily: "'Playfair Display',serif" }}>
                        {lang === 'en' ? page.titleEn || page.title : page.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-gray-600">
                        {lang === 'en' ? page.detailEn || page.detail : page.detail}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="flex min-h-[350px] flex-col justify-center rounded-lg border border-[#e9dfd0] px-6 py-10 text-center md:min-h-[420px]">
                    {page.image
                      ? <img src={page.image} alt={lang === 'en' ? page.altEn || page.titleEn || page.title : page.alt || page.title} className="mb-5 max-h-48 w-full rounded-lg object-cover" />
                      : <span className="mb-5 text-4xl" aria-hidden="true">🎻</span>}
                    {page.year && <p className="text-xs tracking-[0.2em] text-rose-700">{page.year}</p>}
                    <h3 className="mt-3 text-3xl leading-tight text-gray-900 sm:text-4xl" style={{ fontFamily: "'Playfair Display',serif" }}>
                      {lang === 'en' ? page.titleEn || page.title : page.title}
                    </h3>
                    <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-gray-600">
                      {lang === 'en' ? page.detailEn || page.detail : page.detail}
                    </p>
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
