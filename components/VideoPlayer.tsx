'use client'
// Trình phát video + danh sách bài, lọc theo thể loại
import { useState } from 'react'

export type VideoItem = { id: string; title: string; youtube_url: string; category?: string | null; year?: string | null }

export function ytId(url?: string | null) {
  if (!url) return null
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([^&\n?#]+)/)
  return m ? m[1] : null
}

export default function VideoPlayer({ videos }: { videos: VideoItem[] }) {
  const categories = ['Tất cả', ...Array.from(new Set(videos.map(v => v.category).filter(Boolean) as string[]))]
  const [active, setActive] = useState<VideoItem | null>(videos[0] || null)
  const [cat, setCat] = useState('Tất cả')
  const list = cat === 'Tất cả' ? videos : videos.filter(v => v.category === cat)

  if (!active) return <p className="text-center text-gray-400 py-16">Chưa có video nào.</p>

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
      <div>
        <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl shadow-black/20 bg-black" style={{ paddingTop: '56.25%' }}>
          <iframe key={active.id} className="absolute inset-0 w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${ytId(active.youtube_url)}?rel=0`}
            title={active.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
        <div className="mt-5">
          <div className="flex items-center gap-2 text-xs text-gray-400 mb-1.5">
            {active.category && <span className="uppercase tracking-[0.18em] text-rose-500 font-medium">{active.category}</span>}
            {active.year && <><span>•</span><span>{active.year}</span></>}
          </div>
          <h2 className="text-2xl text-gray-900 leading-snug" style={{ fontFamily: "'Playfair Display',serif" }}>{active.title}</h2>
          <p className="text-sm text-gray-500 mt-1">Anna Duyên An — violin</p>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap gap-2 mb-4">
          {categories.map(c => (
            <button key={c} onClick={() => setCat(c)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${cat === c ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1 -mr-1">
          {list.map(v => {
            const on = active.id === v.id
            const id = ytId(v.youtube_url)
            return (
              <button key={v.id} onClick={() => setActive(v)}
                className={`w-full text-left flex gap-3 p-2 rounded-xl transition-colors ${on ? 'bg-rose-50 ring-1 ring-rose-200' : 'hover:bg-white'}`}>
                <div className="relative w-28 flex-shrink-0 aspect-video rounded-lg overflow-hidden bg-gray-200">
                  {id && <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" loading="lazy" className="w-full h-full object-cover" />}
                  {on && <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xs font-medium">Đang phát</div>}
                </div>
                <div className="min-w-0 py-0.5">
                  <p className={`text-sm leading-snug line-clamp-2 ${on ? 'text-rose-600 font-medium' : 'text-gray-800'}`}>{v.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{[v.year, v.category].filter(Boolean).join(' · ')}</p>
                </div>
              </button>
            )
          })}
          {list.length === 0 && <p className="text-center text-gray-400 text-sm py-8">Chưa có video</p>}
        </div>
      </div>
    </div>
  )
}
