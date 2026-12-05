'use client'
// Cuốn sách lật trang mềm (thư viện StPageFlip): trang giấy cong theo ngón tay / chuột,
// có bóng đổ. Máy tính mở 2 trang, điện thoại tự chuyển 1 trang.
import { forwardRef, useImperativeHandle, useRef, type MutableRefObject, type ReactNode } from 'react'
import HTMLFlipBook from 'react-pageflip'
import type { ViolinAlbumPage } from '@/lib/violin-album'

export type AlbumBookHandle = { next: () => void; prev: () => void }

const Sheet = forwardRef<HTMLDivElement, { children: ReactNode; hard?: boolean; className?: string }>(
  function Sheet({ children, hard, className = '' }, ref) {
    return (
      <div ref={ref} data-density={hard ? 'hard' : 'soft'} className={`overflow-hidden ${className}`}>
        {children}
      </div>
    )
  },
)

function PageContent({ page, lang, number }: { page?: ViolinAlbumPage; lang: 'vi' | 'en'; number: number }) {
  const en = lang === 'en'
  const paper = 'h-full w-full bg-[#f7f0e5] p-5 sm:p-6'
  if (!page) return <div className={paper} />
  const title = en ? page.titleEn || page.title : page.title
  const detail = en ? page.detailEn || page.detail : page.detail
  const alt = en ? page.altEn || page.titleEn || page.title : page.alt || page.title

  // Trang chỉ có ảnh (album trong bài viết): ảnh đặt giữa trang giấy, giữ nguyên tỉ lệ
  if (page.image && !title && !detail) {
    return (
      <div className={`relative flex items-center justify-center ${paper}`}>
        <img src={page.image} alt={alt || ''} draggable={false} loading="lazy"
          className="max-h-full max-w-full select-none rounded-sm bg-white object-contain p-1.5 shadow-[0_3px_12px_rgba(80,50,20,.22)]" />
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-gray-400">{number}</span>
      </div>
    )
  }

  return (
    <div className={`relative ${paper}`}>
      {page.kind === 'story' && page.image ? (
        <div className="flex h-full flex-col">
          <div className="min-h-0 flex-1 overflow-hidden rounded-md bg-[#e8dfd3] shadow-[0_2px_10px_rgba(80,50,20,.15)]">
            <img src={page.image} alt={alt} draggable={false}
              className={`h-full w-full select-none ${page.fit === 'contain' ? 'bg-white object-contain p-1' : 'object-cover'}`} />
          </div>
          <div className="pb-3 pt-4">
            {page.year && <p className="text-[11px] tracking-[0.18em] text-rose-700">{page.year}</p>}
            <h3 className="mt-1 text-lg leading-snug text-gray-900 sm:text-xl" style={{ fontFamily: "'Playfair Display',serif" }}>{title}</h3>
            {detail && <p className="mt-1.5 line-clamp-4 text-[13px] leading-relaxed text-gray-600 sm:text-sm">{detail}</p>}
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center rounded-md border border-[#e3d6c2] px-5 text-center">
          {page.image
            ? <img src={page.image} alt={alt} draggable={false} className="mb-5 max-h-44 w-full select-none rounded-md object-cover" style={{ objectPosition: "50% 30%" }} />
            : <span className="mb-5 text-4xl" aria-hidden="true">🎻</span>}
          {page.year && <p className="text-[11px] tracking-[0.2em] text-rose-700">{page.year}</p>}
          <h3 className="mt-3 text-2xl leading-tight text-gray-900 sm:text-3xl" style={{ fontFamily: "'Playfair Display',serif" }}>{title}</h3>
          {detail && <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-gray-600">{detail}</p>}
        </div>
      )}
      <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-gray-400">{number}</span>
    </div>
  )
}

// apiRef: nơi trang cha nhận các lệnh lật (next/prev) — dùng prop thay vì ref vì sách được tải động
export default function AlbumBook({ pages, lang, title, subtitle = 'Anna Duyên An', coverImage, onFlip, apiRef }: {
  pages: ViolinAlbumPage[]; lang: 'vi' | 'en'; title: string; subtitle?: string; coverImage?: string
  onFlip?: (index: number, total: number) => void
  apiRef?: MutableRefObject<AlbumBookHandle | null>
}) {
  const book = useRef<any>(null)
  useImperativeHandle(apiRef, () => ({
    next: () => book.current?.pageFlip()?.flipNext(),
    prev: () => book.current?.pageFlip()?.flipPrev(),
  }))

  // Bìa trước + các trang + (trang trắng nếu lẻ) + bìa sau → tổng số chẵn để sách đóng đẹp
  const inner: (ViolinAlbumPage | undefined)[] = [...pages]
  if (inner.length % 2 === 1) inner.push(undefined)
  const total = inner.length + 2
  const cover = 'h-full w-full bg-[#5b2333] text-[#f6e6c8]'
  const leather = { backgroundImage: 'linear-gradient(to right, rgba(0,0,0,.35), rgba(0,0,0,0) 7%, rgba(255,255,255,.06) 8%, rgba(0,0,0,0) 11%)' }

  return (
    <HTMLFlipBook
      ref={book}
      className="mx-auto"
      style={{}}
      width={440}
      height={600}
      size="stretch"
      minWidth={260}
      maxWidth={520}
      minHeight={360}
      maxHeight={720}
      startPage={0}
      drawShadow
      maxShadowOpacity={0.45}
      flippingTime={900}
      usePortrait
      startZIndex={0}
      autoSize
      showCover
      mobileScrollSupport
      clickEventForward
      useMouseEvents
      swipeDistance={20}
      showPageCorners
      disableFlipByClick={false}
      onFlip={(e: { data: number }) => onFlip?.(e.data, total)}
    >
      <Sheet hard>
        <div className={`relative ${cover}`} style={leather}>
          {coverImage && <img src={coverImage} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity" />}
          <div className="relative flex h-full flex-col justify-end p-8 pl-10">
            <span className="mb-3 text-4xl">🎻</span>
            <p className="text-3xl leading-tight" style={{ fontFamily: "'Playfair Display',serif" }}>{title}</p>
            <p className="mt-3 text-xs uppercase tracking-[0.2em] opacity-70">{subtitle}</p>
          </div>
        </div>
      </Sheet>
      {inner.map((p, i) => (
        <Sheet key={p?.id || `blank-${i}`}>
          <PageContent page={p} lang={lang} number={i + 1} />
        </Sheet>
      ))}
      <Sheet hard>
        <div className={`flex items-center justify-center ${cover}`} style={leather}>
          <p className="text-sm italic opacity-70" style={{ fontFamily: "'Playfair Display',serif" }}>
            {lang === 'en' ? 'To be continued…' : 'Còn tiếp…'}
          </p>
        </div>
      </Sheet>
    </HTMLFlipBook>
  )
}
