import Milestones from '@/components/Milestones'

export const revalidate = 60

export const metadata = {
  title: 'Ghi nhận · Anna Duyên An',
  description: 'Những dấu mốc trên hành trình âm nhạc, nghệ thuật và cộng đồng của Anna Duyên An',
}

export default function GhiNhanPage() {
  return <Milestones lang="vi" />
}
