import PostDetail from '../../../components/PostDetail'
export default function NhatKyDetail({ params }: any) {
  return <PostDetail slug={params.slug} backHref="/nhat-ky" backLabel="Nhật ký" />
}
// Bài viết được dựng lần đầu khi có người mở, sau đó lưu cache (làm mới mỗi 60 giây)
export const revalidate = 60
export async function generateStaticParams() { return [] }
