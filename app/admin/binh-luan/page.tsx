'use client'
// Quản lý bình luận: xem tất cả bình luận mới nhất, mở bài, xoá bình luận không phù hợp
import { useEffect, useState } from 'react'
import { createClient } from '@/app/lib/supabase/client'

const PATH: Record<number, string> = { 1: 'nhat-ky', 3: 'nghe-thuat', 4: 'hoc-thuat', 5: 'ban-be', 6: 'xa-hoi' }

type Row = {
  id: string; author_name: string | null; content: string; created_at: string
  posts: { title: string; slug: string; category_id: number } | null
}

export default function BinhLuanAdmin() {
  const supabase = createClient()
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('comments')
      .select('id,author_name,content,created_at,posts(title,slug,category_id)')
      .order('created_at', { ascending: false }).limit(200)
      .then(({ data }) => { setRows((data as any) || []); setLoading(false) })
  }, [])

  const remove = async (id: string) => {
    if (!confirm('Xoá bình luận này?')) return
    const { data } = await supabase.from('comments').delete().eq('id', id).select('id')
    if (data?.length) setRows(r => r.filter(x => x.id !== id))
    else alert('Chưa xoá được bình luận.')
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">💬 Bình luận <span className="text-rose-400 text-lg font-normal">({rows.length})</span></h1>
      <p className="text-sm text-gray-400 mb-6">Bình luận mới nhất ở trên. Chỉ thành viên đã duyệt mới bình luận được.</p>

      {loading ? <p className="text-gray-400">Đang tải...</p>
        : rows.length === 0 ? <div className="bg-white rounded-2xl border p-8 text-center text-gray-400">Chưa có bình luận nào.</div>
        : (
          <div className="space-y-3">
            {rows.map(r => {
              const href = r.posts && PATH[r.posts.category_id] ? `/${PATH[r.posts.category_id]}/${r.posts.slug}` : null
              return (
                <div key={r.id} className="bg-white rounded-2xl border p-4">
                  <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                    <span className="font-medium text-gray-800">{r.author_name || 'Thành viên'}</span>
                    <span className="text-xs text-gray-400">{new Date(r.created_at).toLocaleString('vi-VN')}</span>
                  </div>
                  <p className="text-gray-700 mt-1 whitespace-pre-line break-words">{r.content}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t text-xs">
                    {href
                      ? <a href={href} target="_blank" className="text-rose-500 hover:underline truncate max-w-[70%]">↗ {r.posts?.title}</a>
                      : <span className="text-gray-400 truncate max-w-[70%]">{r.posts?.title}</span>}
                    <button onClick={() => remove(r.id)} className="px-3 py-1.5 border border-red-200 rounded-lg text-red-500 hover:bg-red-50">Xoá</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
    </div>
  )
}
