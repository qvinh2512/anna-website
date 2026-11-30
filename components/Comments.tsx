'use client'
// Bình luận dưới mỗi bài viết — thành viên đã được duyệt mới viết được
import { useEffect, useState } from 'react'
import { createClient } from '@/app/lib/supabase/client'

type C = { id: string; user_id: string; author_name: string | null; content: string; created_at: string }
type Me = { id: string; name: string; approved: boolean; admin: boolean } | null

const serif = { fontFamily: "'Playfair Display',serif" }

function ago(iso: string) {
  const d = (Date.now() - new Date(iso).getTime()) / 1000
  if (d < 60) return 'vừa xong'
  if (d < 3600) return `${Math.floor(d / 60)} phút trước`
  if (d < 86400) return `${Math.floor(d / 3600)} giờ trước`
  if (d < 86400 * 7) return `${Math.floor(d / 86400)} ngày trước`
  return new Date(iso).toLocaleDateString('vi-VN')
}

export default function Comments({ postId }: { postId: string }) {
  const supabase = createClient()
  const [list, setList] = useState<C[]>([])
  const [me, setMe] = useState<Me>(null)
  const [ready, setReady] = useState(false)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    ;(async () => {
      const [{ data: rows }, { data: { user } }] = await Promise.all([
        supabase.from('comments').select('id,user_id,author_name,content,created_at')
          .eq('post_id', postId).order('created_at', { ascending: true }),
        supabase.auth.getUser(),
      ])
      setList((rows as C[]) || [])
      if (user) {
        const { data: p } = await supabase.from('profiles')
          .select('full_name,username,is_approved,role').eq('id', user.id).single()
        setMe({ id: user.id, name: p?.full_name || p?.username || 'Bạn', approved: !!p?.is_approved, admin: ['anna', 'admin'].includes(p?.role) })
      }
      setReady(true)
    })()
  }, [postId])

  const send = async () => {
    const content = text.trim()
    if (!content) return
    setSending(true); setErr('')
    const { data, error } = await supabase.from('comments').insert({ post_id: postId, content })
      .select('id,user_id,author_name,content,created_at').single()
    setSending(false)
    if (error || !data) { setErr('Chưa gửi được bình luận, vui lòng thử lại.'); return }
    setList(l => [...l, data as C]); setText('')
  }

  const remove = async (id: string) => {
    if (!confirm('Xoá bình luận này?')) return
    const { data } = await supabase.from('comments').delete().eq('id', id).select('id')
    if (data?.length) setList(l => l.filter(c => c.id !== id))
    else alert('Chưa xoá được bình luận.')
  }

  return (
    <section className="max-w-3xl mx-auto px-6 pb-16">
      <div className="bg-white rounded-3xl border border-gray-100 p-5 sm:p-8">
        <h2 className="text-2xl text-gray-900 mb-6" style={serif}>
          Bình luận {list.length > 0 && <span className="text-rose-400 text-lg">({list.length})</span>}
        </h2>

        {list.length === 0 && ready && (
          <p className="text-sm text-gray-400 mb-6">Chưa có bình luận nào. Hãy là người đầu tiên gửi lời nhắn cho Anna 🎻</p>
        )}

        <ul className="space-y-5 mb-8">
          {list.map(c => (
            <li key={c.id} className="flex gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-400 to-violet-500 text-white flex items-center justify-center text-sm font-medium flex-shrink-0">
                {(c.author_name || '?').trim().charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-sm font-medium text-gray-800">{c.author_name || 'Thành viên'}</span>
                  <span className="text-xs text-gray-400">{ago(c.created_at)}</span>
                  {me && (me.admin || me.id === c.user_id) && (
                    <button onClick={() => remove(c.id)} className="text-xs text-gray-300 hover:text-red-500 ml-auto">Xoá</button>
                  )}
                </div>
                <p className="text-[15px] text-gray-700 leading-relaxed whitespace-pre-line break-words mt-0.5">{c.content}</p>
              </div>
            </li>
          ))}
        </ul>

        {!ready ? null : !me ? (
          <div className="rounded-2xl bg-rose-50/60 p-4 text-sm text-gray-600 text-center">
            <a href="/dang-nhap" className="text-rose-600 font-medium">Đăng nhập</a> hoặc{' '}
            <a href="/dang-ky" className="text-rose-600 font-medium">đăng ký thành viên</a> để bình luận.
          </div>
        ) : !me.approved ? (
          <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-700 text-center">
            Tài khoản của bạn đang chờ duyệt. Sau khi được duyệt, bạn có thể bình luận.
          </div>
        ) : (
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-400 to-violet-500 text-white flex items-center justify-center text-sm font-medium flex-shrink-0">
              {me.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <textarea value={text} onChange={e => setText(e.target.value)} rows={3} maxLength={2000}
                placeholder="Viết bình luận..."
                className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-[15px] focus:outline-none focus:border-rose-300 resize-y" />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-red-500">{err}</span>
                <button onClick={send} disabled={sending || !text.trim()}
                  className="px-5 py-2 rounded-full bg-rose-500 text-white text-sm disabled:opacity-40 active:bg-rose-600">
                  {sending ? 'Đang gửi...' : 'Gửi bình luận'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
