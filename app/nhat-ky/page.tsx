import PostList from '../../components/PostList'

export const metadata = { title: 'Nhật ký · Anna Duyên An' }

export default function NhatKyPage() {
  return <PostList categoryId={1} basePath="nhat-ky" title="Nhật ký" emoji="📖" kicker="Hằng ngày"
    subtitle="Những trang nhật ký của Anna — suy nghĩ, cảm xúc và kỷ niệm." color="rose" settingKey="menu_nhatky" />
}
