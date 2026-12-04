'use client'
// Album "Hành trình của Anna" — sách lật trang 3D.
// Máy tính: mở 2 trang, trang phải lật qua gáy sách. Điện thoại: 1 trang, lật sang trái.
// Lật bằng nút ← →, vuốt ngang, hoặc phím mũi tên. Nội dung sửa ở Admin → Album hành trình.

import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react'
import { DEFAULT_VIOLIN_ALBUM, type ViolinAlbumContent, type ViolinAlbumPage } from '@/lib/violin-album'

const DURATION = 850 // ms — thời gian một lần lật

type Flip = { dir: 1 | -1; target: number; run: boolean }

function PageFace({ page, lang, number, total, side }: {
  page?: ViolinAlbumPage; lang: 'vi' | 'en'; number: number; total: number; side: 'left' | 'right'
}) {
  const en = lang === 'en'
  // Mép gáy sách đổ bóng nhẹ cho cảm giác giấy thật
  const spine = side === 'left'
    ? 'linear-gradient(to left, rgba(120,90,50,.18), rgba(120,90,50,0) 9%)'
    : 'linear-gradient(to right, rgba(120,90,50,.18), rgba(120,90,50,0) 9%)'

  if (!page) {
    return <div className="h-full w-full bg-[#f7f0e5]" style={{ backgroundImage: spine }} />
  }
  const title = en ? page.titleEn || page.title : page.title
  const detail = en ? page.detailEn || page.detail : page.detail
  const alt = en ? page.altEn || page.titleEn || page.title : page.alt || page.title

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f7f0e5] p-5 sm:p-7" style={{ backgroundImage: spine }}>
      {page.kind === 'story' && page.image ? (
        <div className="flex h-full flex-col">
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-md bg-[#e8dfd3] shadow-[0_2px_10px_rgba(80,50,20,.15)]">
            <img src={page.image} alt={alt} draggable={false} className="h-full w-full select-none object-cover" />
          </div>
          <div className="pt-4">
            {page.year && <p className="text-[11px] tracking-[0.18em] text-rose-700">{page.year}</p>}
            <h3 className="mt-1 text-xl leading-snug text-gray-900" style={{ fontFamily: "'Playfair Display',serif" }}>{title}</h3>
            {detail && <p className="mt-1.5 line-clamp-4 text-sm leading-relaxed text-gray-600">{detail}</p>}
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center rounded-md border border-[#e3d6c2] px-5 text-center">
          {page.image
            ? <img src={page.image} alt={alt} draggable={false} className="mb-5 max-h-44 w-full select-none rounded-md object-cover" />
            : <span className="mb-5 text-4xl" aria-hidden="true">🎻</span>}
          {page.year && <p className="text-[11px] tracking-[0.2em] text-rose-700">{page.year}</p>}
          <h3 className="mt-3 text-3xl leading-tight text-gray-900 sm:text-4xl" style={{ fontFamily: "'Playfair Display',serif" }}>{title}</h3>
          {detail && <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-gray-600">{detail}</p>}
        </div>
      )}
      <span className={`absolute bottom-2 text-[10px] text-gray-400 ${side === 'left' ? 'left-4' : 'right-4'}`}>
        {number} / {total}
      </span>
    </div>
  )
}

export default function ViolinAlbum({ lang, album = DEFAULT_VIOLIN_ALBUM }: { lang: 'vi' | 'en'; album?: ViolinAlbumContent }) {
  const [isMobile, setIsMobile] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [spread, setSpread] = useState(0)   // chỉ số "mặt sách" đang mở
  const [flip, setFlip] = useState<Flip | null>(null)
  const [reduced, setReduced] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const bookRef = useRef<HTMLDivElement>(null)

  const pages = album.pages
  const per = isMobile ? 1 : 2
  const spreads = Math.max(1, Math.ceil(pages.length / per))
  const albumTitle = lang === 'en' ? album.titleEn || album.title : album.title
  const labels = lang === 'en'
    ? { kicker: 'Photo album', hint: 'Swipe or use ← → to turn pages', open: 'Open album', close: 'Close album', previous: 'Previous page', next: 'Next page' }
    : { kicker: 'Album ảnh', hint: 'Vuốt hoặc bấm ← → để lật trang', open: 'Mở album', close: 'Đóng album', previous: 'Trang trước', next: 'Trang sau' }

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => { setIsMobile(media.matches); setReduced(motion.matches) }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  // Khi đổi giữa điện thoại / máy tính, giữ đúng trang đang xem
  const prevPer = useRef(per)
  useEffect(() => {
    if (prevPer.current !== per) {
      setSpread(s => Math.floor((s * prevPer.current) / per))
      prevPer.current = per
    }
  }, [per])

  // Tải trước ảnh của các trang kế bên để lật không bị giật
  useEffect(() => {
    if (!isOpen) return
    const from = Math.max(0, (spread - 1) * per)
    const to = Math.min(pages.length, (spread + 2) * per)
    pages.slice(from, to).forEach(p => { if (p.image) { const img = new Image(); img.src = p.image } })
  }, [isOpen, spread, per, pages])

  const pageAt = (s: number, offset: number) => pages[s * per + offset]

  const turn = useCallback((dir: 1 | -1) => {
    if (flip) return
    const target = spread + dir
    if (target < 0 || target >= spreads) return
    if (reduced) { setSpread(target); return }
    setFlip({ dir, target, run: false })
    // Bước 2 khung hình sau mới bắt đầu xoay để trình duyệt kịp vẽ vị trí ban đầu
    requestAnimationFrame(() => requestAnimationFrame(() => setFlip(f => f && { ...f, run: true })))
  }, [flip, spread, spreads, reduced])

  // Kết thúc lật (dự phòng bằng hẹn giờ nếu sự kiện transitionend không tới)
  useEffect(() => {
    if (!flip?.run) return
    const t = setTimeout(() => { setSpread(flip.target); setFlip(null) }, DURATION + 60)
    return () => clearTimeout(t)
  }, [flip])

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); turn(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1) }
  }
  const onTouchStart = (e: TouchEvent<HTMLElement>) => { touchStartX.current = e.changedTouches[0].clientX }
  const onTouchEnd = (e: TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return
    const d = e.changedTouches[0].clientX - touchStartX.current
    if (d < -40) turn(1)
    if (d > 40) turn(-1)
    touchStartX.current = null
  }

  const open = () => {
    setIsOpen(true)
    setTimeout(() => bookRef.current?.focus({ preventScroll: true }), 50)
  }

  // ----- Nội dung các lớp trong lúc lật -----
  const cur = spread
  const tgt = flip?.target ?? spread
  const ease = `transform ${DURATION}ms cubic-bezier(.45,.05,.25,1)`
  const pageNo = (s: number, o: number) => s * per + o + 1

  // Máy tính: lớp tĩnh trái/phải + 1 tờ giấy đang lật
  const staticLeft = flip?.dir === -1 ? tgt : cur
  const staticRight = flip?.dir === 1 ? tgt : cur
  // Điện thoại: lớp nằm dưới là trang sẽ hiện ra (lật tới) hoặc trang hiện tại (lật lùi)
  const mobileUnder = flip?.dir === 1 ? tgt : cur

  const rotation = (() => {
    if (!flip) return 0
    if (isMobile) return flip.dir === 1 ? (flip.run ? -180 : 0) : (flip.run ? 0 : -180)
    return flip.dir === 1 ? (flip.run ? -180 : 0) : (flip.run ? 180 : 0)
  })()
  // Độ đậm của bóng đổ: mạnh nhất khi tờ giấy dựng đứng giữa chừng
  const shade = flip ? (flip.run ? 0 : 0.25) : 0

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
        // Bìa sách khi đang đóng
        <button type="button" onClick={open}
          className="group relative mx-auto block h-72 w-full max-w-sm overflow-hidden rounded-r-xl rounded-l-sm bg-[#5b2333] text-left shadow-[6px_8px_24px_rgba(60,20,30,.35)] transition-transform duration-500 hover:-rotate-1 hover:scale-[1.02]"
          style={{ backgroundImage: 'linear-gradient(to right, rgba(0,0,0,.35), rgba(0,0,0,0) 8%, rgba(255,255,255,.06) 9%, rgba(0,0,0,0) 12%)' }}>
          {pages.find(p => p.image) && (
            <img src={pages.find(p => p.image)!.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity" />
          )}
          <div className="relative flex h-full flex-col justify-end p-8 pl-10">
            <span className="mb-3 text-3xl">🎻</span>
            <p className="text-2xl leading-tight text-[#f6e6c8]" style={{ fontFamily: "'Playfair Display',serif" }}>{albumTitle}</p>
            <p className="mt-2 text-xs tracking-[0.2em] text-[#f6e6c8]/70 uppercase">{labels.open} →</p>
          </div>
        </button>
      )}

      {isOpen && (
        <div className="animate-[albumIn_.5s_ease-out]">
          <style>{`@keyframes albumIn{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}`}</style>
          <p className="mb-3 text-center text-xs text-gray-400">{labels.hint}</p>

          <div
            ref={bookRef}
            tabIndex={0}
            onKeyDown={onKey}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            className="relative mx-auto h-[480px] w-full max-w-4xl select-none outline-none sm:h-[520px]"
            style={{ perspective: '2200px' }}
            aria-roledescription="book"
          >
            <div className={`relative h-full w-full rounded-lg shadow-[0_18px_40px_-12px_rgba(80,50,20,.35)] ${isMobile ? 'overflow-hidden' : ''}`}>
              {isMobile ? (
                <>
                  <div className="absolute inset-0 rounded-lg">
                    <PageFace page={pageAt(mobileUnder, 0)} lang={lang} number={pageNo(mobileUnder, 0)} total={pages.length} side="right" />
                  </div>
                  {flip && (
                    <div className="absolute inset-0 z-10 rounded-lg"
                      style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d', transform: `rotateY(${rotation}deg)`, transition: flip.run ? ease : 'none' }}>
                      <div className="absolute inset-0 rounded-lg [backface-visibility:hidden]">
                        <PageFace page={pageAt(flip.dir === 1 ? cur : tgt, 0)} lang={lang} number={pageNo(flip.dir === 1 ? cur : tgt, 0)} total={pages.length} side="right" />
                      </div>
                      <div className="absolute inset-0 rounded-lg bg-[#efe5d6] [backface-visibility:hidden] [transform:rotateY(180deg)]" />
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Trang trái & phải nằm yên */}
                  <div className="absolute inset-y-0 left-0 w-1/2 overflow-hidden rounded-l-lg border-r border-[#e3d6c2]">
                    <PageFace page={pageAt(staticLeft, 0)} lang={lang} number={pageNo(staticLeft, 0)} total={pages.length} side="left" />
                  </div>
                  <div className="absolute inset-y-0 right-0 w-1/2 overflow-hidden rounded-r-lg">
                    <PageFace page={pageAt(staticRight, 1)} lang={lang} number={pageNo(staticRight, 1)} total={pages.length} side="right" />
                    <div className="pointer-events-none absolute inset-0 bg-black transition-opacity" style={{ opacity: flip?.dir === 1 ? shade : 0, transitionDuration: `${DURATION}ms` }} />
                  </div>

                  {/* Tờ giấy đang lật */}
                  {flip && (
                    <div
                      className="absolute inset-y-0 z-10 w-1/2"
                      style={{
                        left: flip.dir === 1 ? '50%' : 0,
                        transformOrigin: flip.dir === 1 ? 'left center' : 'right center',
                        transformStyle: 'preserve-3d',
                        transform: `rotateY(${rotation}deg)`,
                        transition: flip.run ? ease : 'none',
                      }}
                    >
                      {/* Mặt trước */}
                      <div className={`absolute inset-0 overflow-hidden [backface-visibility:hidden] ${flip.dir === 1 ? 'rounded-r-lg' : 'rounded-l-lg'}`}>
                        {flip.dir === 1
                          ? <PageFace page={pageAt(cur, 1)} lang={lang} number={pageNo(cur, 1)} total={pages.length} side="right" />
                          : <PageFace page={pageAt(cur, 0)} lang={lang} number={pageNo(cur, 0)} total={pages.length} side="left" />}
                      </div>
                      {/* Mặt sau */}
                      <div className={`absolute inset-0 overflow-hidden [backface-visibility:hidden] [transform:rotateY(180deg)] ${flip.dir === 1 ? 'rounded-l-lg' : 'rounded-r-lg'}`}>
                        {flip.dir === 1
                          ? <PageFace page={pageAt(tgt, 0)} lang={lang} number={pageNo(tgt, 0)} total={pages.length} side="left" />
                          : <PageFace page={pageAt(tgt, 1)} lang={lang} number={pageNo(tgt, 1)} total={pages.length} side="right" />}
                      </div>
                    </div>
                  )}

                  {/* Gáy sách */}
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-6 -translate-x-1/2"
                    style={{ background: 'linear-gradient(to right, rgba(0,0,0,0), rgba(90,60,30,.12) 45%, rgba(90,60,30,.12) 55%, rgba(0,0,0,0))' }} />
                </>
              )}
            </div>

            {/* Vùng bấm hai bên mép để lật */}
            <button type="button" aria-label={labels.previous} onClick={() => turn(-1)} disabled={spread === 0}
              className="absolute inset-y-0 left-0 z-30 w-1/5 cursor-w-resize disabled:cursor-default" />
            <button type="button" aria-label={labels.next} onClick={() => turn(1)} disabled={spread >= spreads - 1}
              className="absolute inset-y-0 right-0 z-30 w-1/5 cursor-e-resize disabled:cursor-default" />
          </div>

          <div className="mx-auto mt-5 flex max-w-4xl items-center justify-between">
            <button type="button" onClick={() => turn(-1)} disabled={spread === 0 || !!flip}
              className="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 transition hover:bg-white disabled:opacity-40">
              ← <span className="hidden sm:inline">{labels.previous}</span>
            </button>
            {/* Chấm chỉ vị trí */}
            <div className="flex flex-wrap justify-center gap-1.5" aria-live="polite">
              {Array.from({ length: spreads }).map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === (flip?.target ?? spread) ? 'w-5 bg-rose-500' : 'w-1.5 bg-gray-300'}`} />
              ))}
            </div>
            <button type="button" onClick={() => turn(1)} disabled={spread >= spreads - 1 || !!flip}
              className="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 transition hover:bg-white disabled:opacity-40">
              <span className="hidden sm:inline">{labels.next} </span>→
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
