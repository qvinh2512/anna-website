import type { Metadata } from 'next'
import { createClient } from '@/app/lib/supabase/server'
import { ProfileContent, ProfilePrint } from './ProfileContent'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const metadata: Metadata = {
  title: 'Artist Profile | Anna Duyên An',
  robots: { index: false, follow: false },
}

export default async function ArtistProfile() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let role = ''
  if (user) {
    const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
    role = data?.role || ''
  }
  // Never retrieve draft content for visitors; access is also restricted by Supabase RLS.
  const canSeeDraft = role === 'anna' || role === 'admin'
  const base = supabase.from('posts').select('id,title,excerpt,content,images,status')
    .contains('tags', ['artist profile'])
  const query = canSeeDraft ? base : base.eq('status', 'published')
  const { data: post } = await query.order('created_at', { ascending: false }).limit(1).maybeSingle()

  if (!post || (!canSeeDraft && post.status !== 'published')) {
    return <div className="min-h-[60vh] flex items-center justify-center bg-[#fffaf5] px-6">
      <div className="text-center max-w-md py-20">
        <h1 className="font-serif text-3xl text-[#382a2d] mb-4">Artist Profile</h1>
        <p className="text-gray-500 mb-8">Hồ sơ chưa được công bố.</p>
        <a href="/" className="text-rose-600 hover:underline">← Về trang chủ</a>
      </div>
    </div>
  }

  const cover = Array.isArray(post.images) && typeof post.images[0] === 'string'
    ? post.images[0] : '/anna-hero.jpg'
  const editLink = '/admin/bai-viet/' + post.id

  return <div className="bg-[#f2e6df] py-6 sm:py-10 px-3 sm:px-6">
    <main className="artist-profile max-w-5xl mx-auto overflow-hidden rounded-2xl bg-[#fffaf5] text-[#382a2d] shadow-xl">
      <div className="profile-actions flex flex-wrap gap-3 items-center justify-between px-5 sm:px-10 py-5 border-b border-[#e6d7ce]">
        <a href="/" className="text-sm text-[#9f6470] hover:underline">← Trang chủ</a>
        <div className="flex flex-wrap items-center gap-3">
          {canSeeDraft && <span className="text-xs border border-[#d7b8b1] rounded-full px-3 py-1.5 text-[#79545b]">
            {post.status === 'published' ? 'Công khai' : 'Nháp · Chỉ quản trị'}
          </span>}
          {role === 'anna' && <a href={editLink} className="rounded-full px-4 py-2 border border-[#d7b8b1] text-sm text-[#79545b] hover:bg-[#f2e6df]">Chỉnh sửa / Hiển thị</a>}
          <ProfilePrint />
        </div>
      </div>
      <header className="profile-hero grid md:grid-cols-2 border-b border-[#e6d7ce]">
        <figure className="bg-[#e5c4c4] m-0 overflow-hidden">
          <img src={cover} alt="Anna Duyên An — violin" className="w-full h-full object-contain max-h-[660px]" />
        </figure>
        <div className="flex flex-col justify-center py-10 px-7 sm:px-12">
          <p className="uppercase tracking-[0.24em] text-xs font-semibold text-[#9f6470]">Young violinist</p>
          <h1 className="font-serif text-5xl sm:text-6xl leading-tight mt-4 mb-5">Anna <em className="block text-[#9f6470]">Duyên An</em></h1>
          <p className="font-serif text-lg text-[#a68155] mb-6">Artist Profile</p>
          <p className="text-base text-[#79626a] leading-relaxed">{post.excerpt}</p>
        </div>
      </header>
      <ProfileContent content={post.content || ''} />
      <div className="px-6 sm:px-12 py-6 border-t border-[#e6d7ce] text-xs tracking-widest uppercase text-[#9f6470]">Anna Duyên An · Artist Profile</div>
    </main>
    <style>{`
      .artist-profile .profile-copy {max-width:850px;margin:auto;padding:3rem 2rem;color:#382a2d;line-height:1.75}
      .artist-profile .profile-copy h2 {font-family:inherit!important;font-kerning:normal;letter-spacing:normal;font-size:1.9rem;line-height:1.25;color:#79545b;margin-top:2rem;margin-bottom:1rem;font-weight:600}
      .artist-profile .profile-copy h3 {font-family:inherit!important;font-kerning:normal;letter-spacing:normal;font-size:1.3rem;color:#9f6470;margin-top:1.5rem;margin-bottom:.5rem}
      .artist-profile .profile-copy p {margin:.8rem 0}
      .artist-profile .profile-copy li {margin:.4rem 0}
      .artist-profile .profile-copy hr {border:0;border-top:1px solid #e6d7ce;margin:2rem 0}
      @media (max-width:600px){.artist-profile .profile-copy{padding:1.7rem}.artist-profile .profile-copy h2{font-size:1.5rem}}
      @media print {
        nav,footer,.profile-actions {display:none!important}
        body {background:white!important}
        .artist-profile {max-width:none!important;margin:0!important;border-radius:0!important;box-shadow:none!important}
        .artist-profile .profile-hero {display:grid!important;grid-template-columns:42% 58%!important;break-inside:avoid}
        .artist-profile .profile-hero img {max-height:410px!important}
        .artist-profile .profile-copy {padding:1.5rem 1rem!important;font-size:11pt}
        .artist-profile h2,.artist-profile h3 {break-after:avoid}
        .artist-profile li {break-inside:avoid}
      }
    `}</style>
  </div>
}
