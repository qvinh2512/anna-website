'use client'
// Chỉ hiện nội dung bên trong khi Anna (quản trị) đang đăng nhập
import { useEffect, useState } from 'react'
import { createClient } from '../app/lib/supabase/client'

export default function AdminOnly({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const sb = createClient()
    sb.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user
      if (!u) return
      const { data: p } = await sb.from('profiles').select('role').eq('id', u.id).single()
      setOk(p?.role === 'anna')
    })
  }, [])
  return ok ? <>{children}</> : null
}
