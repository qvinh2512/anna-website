'use client'
import { LAYOUTS, type PhotoStyle, type PostLayout } from '@/lib/post-layout'

// Hình minh họa nhỏ cho từng bố cục
function Thumb({ k }: { k: PostLayout }) {
  const img = 'bg-rose-200'
  const line = 'bg-gray-300 rounded-full'
  if (k === 'classic') return (
    <div className="space-y-1">
      <div className={`h-6 rounded ${img}`} />
      <div className={`h-1.5 w-3/4 mx-auto ${line} bg-gray-500`} />
      <div className={`h-1 w-5/6 mx-auto ${line}`} /><div className={`h-1 w-5/6 mx-auto ${line}`} />
    </div>
  )
  if (k === 'magazine') return (
    <div className="space-y-1">
      <div className={`h-8 rounded relative ${img}`}>
        <div className="absolute left-1.5 bottom-1.5 h-1.5 w-1/2 bg-white rounded-full" />
      </div>
      <div className={`h-1 w-5/6 mx-auto ${line}`} />
    </div>
  )
  if (k === 'split') return (
    <div className="flex gap-1 h-10">
      <div className={`w-1/2 rounded ${img}`} />
      <div className="w-1/2 space-y-1 pt-2">
        <div className={`h-1.5 ${line} bg-gray-500`} /><div className={`h-1 ${line}`} /><div className={`h-1 w-2/3 ${line}`} />
      </div>
    </div>
  )
  if (k === 'minimal') return (
    <div className="space-y-1 pt-1">
      <div className={`h-1.5 w-2/3 ${line} bg-gray-500`} />
      <div className={`h-1 ${line}`} /><div className={`h-1 ${line}`} /><div className={`h-1 w-4/5 ${line}`} />
      <div className="flex gap-0.5"><div className={`h-2 flex-1 rounded-sm ${img}`} /><div className={`h-2 flex-1 rounded-sm ${img}`} /></div>
    </div>
  )
  return (
    <div className="space-y-1">
      <div className={`h-1.5 w-1/2 ${line} bg-gray-500`} />
      <div className="grid grid-cols-3 gap-0.5">
        <div className={`h-4 col-span-2 rounded-sm ${img}`} /><div className={`h-4 rounded-sm ${img}`} />
        <div className={`h-3 rounded-sm ${img}`} /><div className={`h-3 col-span-2 rounded-sm ${img}`} />
      </div>
    </div>
  )
}

export default function LayoutPicker({ value, onChange }: { value: PostLayout; onChange: (v: PostLayout) => void }) {
  return (
    <div>
      <label className="block text-xs text-gray-400 uppercase tracking-wide mb-2">🖼️ Bố cục bài viết</label>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {LAYOUTS.map(l => (
          <button key={l.key} type="button" onClick={() => onChange(l.key)}
            className={`text-left p-2.5 rounded-xl border-2 transition-all ${value === l.key ? 'border-rose-400 bg-rose-50 shadow-sm' : 'border-gray-100 hover:border-gray-300 bg-white'}`}>
            <div className="h-12 mb-2"><Thumb k={l.key} /></div>
            <p className={`text-sm font-medium ${value === l.key ? 'text-rose-600' : 'text-gray-700'}`}>{l.name}</p>
            <p className="text-[11px] text-gray-400 leading-snug">{l.desc}</p>
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-400 mt-2">Ảnh bìa là ảnh đầu tiên trong mục &quot;Ảnh bìa&quot; bên dưới. Các ảnh còn lại thành album cuối bài.</p>
    </div>
  )
}

// Chọn cách hiển thị phần ảnh của bài: lưới ảnh hoặc album lật trang
export function PhotoStylePicker({ value, onChange, count }: { value: PhotoStyle; onChange: (v: PhotoStyle) => void; count: number }) {
  const opts: { key: PhotoStyle; icon: string; name: string; desc: string }[] = [
    { key: 'grid', icon: '🔲', name: 'Lưới ảnh', desc: 'Ảnh xếp thành lưới, bấm để phóng to' },
    { key: 'book', icon: '📖', name: 'Album lật trang', desc: 'Ảnh đóng thành cuốn sách, lật từng trang' },
  ]
  return (
    <div>
      <label className="block text-xs text-gray-400 uppercase tracking-wide mb-2">📷 Cách hiển thị ảnh trong bài</label>
      <div className="grid grid-cols-2 gap-2">
        {opts.map(o => (
          <button key={o.key} type="button" onClick={() => onChange(o.key)}
            className={`text-left p-3 rounded-xl border-2 transition-all ${value === o.key ? 'border-rose-400 bg-rose-50 shadow-sm' : 'border-gray-100 hover:border-gray-300 bg-white'}`}>
            <p className={`text-sm font-medium ${value === o.key ? 'text-rose-600' : 'text-gray-700'}`}>{o.icon} {o.name}</p>
            <p className="text-[11px] text-gray-400 leading-snug">{o.desc}</p>
          </button>
        ))}
      </div>
      {value === 'book' && count < 3 && (
        <p className="mt-2 text-xs text-amber-600">Bài mới có {count} ảnh — album lật trang đẹp nhất khi có từ 3 ảnh trở lên.</p>
      )}
    </div>
  )
}
