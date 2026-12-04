'use client'
import { useEffect, useState } from 'react'
import { Eye, EyeOff, Copy, KeyRound, UserPlus, Check } from 'lucide-react'
import { createClient } from '../../lib/supabase/client'
import PasswordInput from '@/components/PasswordInput'

type Member = {
  id: string
  full_name: string
  username: string
  role: string
  is_approved: boolean
  created_at: string
}

type Account = {
  id: string
  email: string
  password: string | null
  passwordIssuedAt: string | null
  lastSignIn: string | null
}

const fmt = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

function PasswordCell({ acc, onReset }: { acc?: Account; onReset: () => void }) {
  const [show, setShow] = useState(false)
  const [copied, setCopied] = useState(false)
  if (!acc) return <span className="text-xs text-gray-300">—</span>

  if (!acc.password) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400" title="Mật khẩu do thành viên tự đặt khi đăng ký nên hệ thống không lưu bản xem được">
          Tự đặt khi đăng ký
        </span>
        <button onClick={onReset} className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-700 hover:bg-amber-100">
          <KeyRound size={12} /> Cấp mật khẩu
        </button>
      </div>
    )
  }

  const copy = async () => {
    await navigator.clipboard.writeText(acc.password!)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div>
      <div className="flex items-center gap-1">
        <code className="rounded bg-gray-50 px-2 py-1 font-mono text-xs text-gray-800">
          {show ? acc.password : '••••••••'}
        </code>
        <button onClick={() => setShow(s => !s)} title={show ? 'Ẩn' : 'Hiện'} className="rounded p-1 text-gray-400 hover:text-rose-500">
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
        <button onClick={copy} title="Sao chép" className="rounded p-1 text-gray-400 hover:text-rose-500">
          {copied ? <Check size={15} className="text-green-600" /> : <Copy size={15} />}
        </button>
        <button onClick={onReset} title="Cấp mật khẩu mới" className="rounded p-1 text-gray-400 hover:text-amber-600">
          <KeyRound size={15} />
        </button>
      </div>
      <p className="mt-0.5 text-[10px] text-gray-400">Cấp lúc {fmt(acc.passwordIssuedAt)}</p>
    </div>
  )
}

export default function ThanhVienPage() {
  const supabase = createClient()
  const [members, setMembers] = useState<Member[]>([])
  const [accounts, setAccounts] = useState<Record<string, Account>>({})
  const [accountError, setAccountError] = useState('')
  const [loading, setLoading] = useState(true)

  // Hộp cấp mật khẩu / tạo tài khoản
  const [resetFor, setResetFor] = useState<Member | null>(null)
  const [newPass, setNewPass] = useState('')
  const [creating, setCreating] = useState(false)
  const [createForm, setCreateForm] = useState({ email: '', full_name: '', username: '', role: 'member', password: '' })
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ title: string; email: string; password: string } | null>(null)
  const [formError, setFormError] = useState('')

  const loadAccounts = async () => {
    try {
      const res = await fetch('/api/admin/members', { cache: 'no-store' })
      const json = await res.json()
      if (json.error) setAccountError(json.error)
      else setAccountError('')
      const map: Record<string, Account> = {}
      for (const u of json.users || []) map[u.id] = u
      setAccounts(map)
    } catch {
      setAccountError('Không tải được thông tin tài khoản.')
    }
  }

  const loadMembers = async () => {
    const { data } = await supabase.from('profiles')
      .select('id,full_name,username,role,is_approved,created_at')
      .order('created_at', { ascending: false })
    if (data) setMembers(data as Member[])
  }

  useEffect(() => {
    Promise.all([loadMembers(), loadAccounts()]).then(() => setLoading(false))
  }, [])

  // Lưu qua hàm admin_update_member (Supabase) để chắc chắn ghi được vào CSDL
  const save = async (id: string, patch: { is_approved?: boolean; role?: string }) => {
    const { error } = await supabase.rpc('admin_update_member', {
      p_id: id,
      p_approved: patch.is_approved ?? null,
      p_role: patch.role ?? null,
    })
    if (!error) {
      setMembers(m => m.map(x => x.id === id ? { ...x, ...patch } : x))
      return
    }
    const { data } = await supabase.from('profiles').update(patch).eq('id', id).select('id')
    if (data && data.length) setMembers(m => m.map(x => x.id === id ? { ...x, ...patch } : x))
    else alert('Chưa lưu được thay đổi. Vui lòng thử lại.')
  }
  const toggleApprove = (id: string, current: boolean) => save(id, { is_approved: !current })
  const setRole = (id: string, role: string) => save(id, { role })

  const post = async (body: object) => {
    setBusy(true)
    setFormError('')
    try {
      const res = await fetch('/api/admin/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok || json.error) { setFormError(json.error || 'Có lỗi xảy ra'); return null }
      return json as { password: string }
    } catch {
      setFormError('Không kết nối được máy chủ.')
      return null
    } finally {
      setBusy(false)
    }
  }

  const doReset = async () => {
    if (!resetFor) return
    const json = await post({ action: 'reset', id: resetFor.id, password: newPass })
    if (!json) return
    setResult({ title: `Mật khẩu mới của ${resetFor.full_name || resetFor.username}`, email: accounts[resetFor.id]?.email || '', password: json.password })
    setResetFor(null)
    setNewPass('')
    loadAccounts()
  }

  const doCreate = async () => {
    const json = await post({ action: 'create', ...createForm })
    if (!json) return
    setResult({ title: `Đã tạo tài khoản cho ${createForm.full_name || createForm.email}`, email: createForm.email, password: json.password })
    setCreating(false)
    setCreateForm({ email: '', full_name: '', username: '', role: 'member', password: '' })
    loadMembers()
    loadAccounts()
  }

  if (loading) return <div className="p-8 text-gray-400">Đang tải...</div>

  const input = 'w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:border-rose-300'

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold" style={{ fontFamily: "'Playfair Display',serif" }}>
          Thành viên <span className="text-rose-400 text-lg">({members.length})</span>
        </h1>
        <button onClick={() => { setCreating(true); setFormError('') }}
          className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-4 py-2 text-sm text-white hover:bg-rose-600">
          <UserPlus size={16} /> Tạo tài khoản
        </button>
      </div>

      {accountError && (
        <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">⚠️ {accountError}</p>
      )}

      <p className="md:hidden text-xs text-gray-400 mb-2">← Vuốt ngang bảng để xem thêm →</p>
      <div className="bg-white rounded-2xl border overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Tên</th>
              <th className="px-4 py-3 text-left">Email đăng nhập</th>
              <th className="px-4 py-3 text-left">Mật khẩu</th>
              <th className="px-4 py-3 text-left">Vai trò</th>
              <th className="px-4 py-3 text-left">Trạng thái</th>
              <th className="px-4 py-3 text-left">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {members.map(m => {
              const acc = accounts[m.id]
              return (
                <tr key={m.id} className="hover:bg-gray-50 align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{m.full_name || '—'}</p>
                    <p className="text-xs text-gray-400">@{m.username || '—'} · ĐK {fmt(m.created_at)}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {acc?.email || '—'}
                    {acc && <p className="text-[10px] text-gray-400">Đăng nhập gần nhất: {fmt(acc.lastSignIn)}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <PasswordCell acc={acc} onReset={() => { setResetFor(m); setNewPass(''); setFormError('') }} />
                  </td>
                  <td className="px-4 py-3">
                    <select value={m.role} onChange={e => setRole(m.id, e.target.value)}
                      className="text-xs border rounded px-2 py-1 bg-white">
                      <option value="member">Thành viên</option>
                      <option value="admin">Admin</option>
                      <option value="anna">Anna</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${m.is_approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {m.is_approved ? '✓ Đã duyệt' : '⏳ Chờ duyệt'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleApprove(m.id, m.is_approved)}
                      className={`text-xs px-3 py-1 rounded-full ${m.is_approved ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                      {m.is_approved ? 'Thu hồi' : 'Duyệt'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {members.length === 0 && <p className="text-center text-gray-400 py-12">Chưa có thành viên nào.</p>}
      </div>
      <p className="mt-3 text-xs text-gray-400">
        Mật khẩu do admin cấp được lưu để xem lại. Mật khẩu thành viên tự đặt khi đăng ký không lưu được bản xem — bấm “Cấp mật khẩu” để đặt mật khẩu mới cho họ.
      </p>

      {/* Hộp cấp mật khẩu */}
      {resetFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setResetFor(null)}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-6" onClick={e => e.stopPropagation()}>
            <h2 className="mb-1 text-lg font-semibold">Cấp mật khẩu mới</h2>
            <p className="mb-4 text-sm text-gray-500">Cho {resetFor.full_name || resetFor.username} ({accounts[resetFor.id]?.email})</p>
            <label className="mb-1 block text-xs text-gray-500">Mật khẩu mới (để trống để tự tạo)</label>
            <PasswordInput value={newPass} onChange={e => setNewPass(e.target.value)} autoComplete="new-password"
              placeholder="Ít nhất 6 ký tự" className={input} />
            {formError && <p className="mt-2 text-xs text-red-500">{formError}</p>}
            <div className="mt-5 flex gap-2">
              <button onClick={doReset} disabled={busy} className="flex-1 rounded-full bg-rose-500 py-2 text-sm text-white hover:bg-rose-600 disabled:opacity-60">
                {busy ? 'Đang lưu…' : 'Cấp mật khẩu'}
              </button>
              <button onClick={() => setResetFor(null)} className="rounded-full border px-4 py-2 text-sm">Huỷ</button>
            </div>
          </div>
        </div>
      )}

      {/* Hộp tạo tài khoản */}
      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setCreating(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 space-y-3" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold">Tạo tài khoản thành viên</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-gray-500">Tên hiển thị</label>
                <input value={createForm.full_name} onChange={e => setCreateForm(f => ({ ...f, full_name: e.target.value }))} className={input} />
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-500">Username</label>
                <input value={createForm.username} onChange={e => setCreateForm(f => ({ ...f, username: e.target.value.toLowerCase() }))} className={input} />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">Email *</label>
              <input type="email" value={createForm.email} onChange={e => setCreateForm(f => ({ ...f, email: e.target.value }))} className={input} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-gray-500">Mật khẩu (trống = tự tạo)</label>
                <PasswordInput value={createForm.password} onChange={e => setCreateForm(f => ({ ...f, password: e.target.value }))}
                  autoComplete="new-password" className={input} />
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-500">Vai trò</label>
                <select value={createForm.role} onChange={e => setCreateForm(f => ({ ...f, role: e.target.value }))} className={`${input} bg-white`}>
                  <option value="member">Thành viên</option>
                  <option value="admin">Admin</option>
                  <option value="anna">Anna</option>
                </select>
              </div>
            </div>
            {formError && <p className="text-xs text-red-500">{formError}</p>}
            <div className="flex gap-2 pt-2">
              <button onClick={doCreate} disabled={busy} className="flex-1 rounded-full bg-rose-500 py-2 text-sm text-white hover:bg-rose-600 disabled:opacity-60">
                {busy ? 'Đang tạo…' : 'Tạo tài khoản'}
              </button>
              <button onClick={() => setCreating(false)} className="rounded-full border px-4 py-2 text-sm">Huỷ</button>
            </div>
          </div>
        </div>
      )}

      {/* Kết quả: hiện mật khẩu để gửi cho thành viên */}
      {result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center">
            <div className="mb-2 text-4xl">🔑</div>
            <h2 className="mb-3 font-semibold">{result.title}</h2>
            <div className="rounded-xl bg-gray-50 p-4 text-left text-sm">
              <p><span className="text-gray-400">Email:</span> {result.email}</p>
              <p className="mt-1"><span className="text-gray-400">Mật khẩu:</span> <code className="font-mono font-semibold">{result.password}</code></p>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => navigator.clipboard.writeText(`Trang: https://annaduyenan.info/dang-nhap\nEmail: ${result.email}\nMật khẩu: ${result.password}`)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border py-2 text-sm hover:bg-gray-50">
                <Copy size={14} /> Sao chép để gửi
              </button>
              <button onClick={() => setResult(null)} className="rounded-full bg-rose-500 px-5 py-2 text-sm text-white">Xong</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
