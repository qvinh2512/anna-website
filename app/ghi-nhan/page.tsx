import Milestones from '@/components/Milestones'

export const revalidate = 60

export const metadata = {
  title: 'Ghi nhận · Anna Duyên An',
  description: 'Những dấu mốc trên hành trình âm nhạc, nghệ thuật và cộng đồng của Anna Duyên An',
}

export default function GhiNhanPage() {
  return (
    <>
      <div className="mx-auto max-w-5xl px-5 pt-6">
        <a href="/hanh-trinh-70-nam-nhac-vien-tphcm.html"
          className="block rounded-lg border border-amber-300/40 bg-slate-900 px-5 py-4 text-white">
          Hành trình 70 năm Nhạc viện TP. Hồ Chí Minh →
        </a>
      </div>
      <Milestones lang="vi" />
    </>
  )
}
