'use client'
// Menu khu quản trị: máy tính = thanh bên trái; điện thoại = thanh cuộn ngang phía trên
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

const ITEMS: [string, string, string][] = [
  ['🏠', 'Tổng quan',    '/admin'],
  ['📝', 'Bài viết',     '/admin/bai-viet'],
  ['✏️', 'Viết bài mới', '/admin/bai-viet/moi'],
  ['🎻', 'Masterclass',  '/admin/masterclass'],
  ['🏆', 'Ghi nhận',     '/admin/ghi-nhan'],
  ['📖', 'Album hành trình', '/admin/album'],
  ['♫', 'Sách Nhạc viện', '/hanh-trinh-70-nam-nhac-vien-tphcm.html?chinh-sua=1'],
  ['💬', 'Bình luận',    '/admin/binh-luan'],
  ['🎬', 'Video',        '/admin/video'],
  ['⭐', 'Giới thiệu',   '/admin/gioi-thieu'],
  ['👤', 'Thành viên',   '/admin/thanh-vien'],
  ['⚙️', 'Cài đặt',      '/admin/cai-dat'],
]

export default function AdminNav() {
  const path = usePathname() || ''
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = bar.current?.querySelector('[data-active="1"]') as HTMLElement | null
    if (el && bar.current) bar.current.scrollLeft = el.offsetLeft - bar.current.clientWidth / 2 + el.clientWidth / 2
  }, [path])
  const active = (href: string) =>
    href === '/admin' ? path === '/admin'
    : href === '/admin/bai-viet' ? path === '/admin/bai-viet' || (path.startsWith('/admin/bai-viet/') && !path.endsWith('/moi'))
    : path === href || path.startsWith(href + '/')

  return (
    <>
      {/* Máy tính */}
      <aside className="hidden md:flex w-52 bg-gray-900 flex-shrink-0 flex-col">
        <div className="px-5 py-5 border-b border-white/10">
          <a href="/" className="text-base italic text-white" style={{ fontFamily: "'Playfair Display',serif" }}>
            Anna <span className="text-yellow-400">Quản lý</span>
          </a>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {ITEMS.map(([icon, label, href]) => (
            <a key={href} href={href}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${active(href) ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}`}>
              <span>{icon}</span>{label}
            </a>
          ))}
        </nav>
        <div className="px-5 py-4 border-t border-white/10">
          <a href="/" className="text-xs text-white/30 hover:text-white/60">← Về trang chủ</a>
        </div>
      </aside>

      {/* Điện thoại */}
      <nav className="md:hidden sticky top-16 z-30 bg-gray-900">
        <div ref={bar} className="flex gap-2 overflow-x-auto px-3 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {ITEMS.map(([icon, label, href]) => (
            <a key={href} href={href} data-active={active(href) ? '1' : undefined}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm whitespace-nowrap transition-colors ${active(href) ? 'bg-rose-500 text-white' : 'bg-white/10 text-white/75'}`}>
              <span>{icon}</span>{label}
            </a>
          ))}
        </div>
      </nav>
    </>
  )
}
