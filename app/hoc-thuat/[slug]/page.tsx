import PostDetail from '../../../components/PostDetail'
export default function HocThuat({ params }: { params: { slug: string } }) {
  return <PostDetail slug={params.slug} backHref="/hoc-thuat" backLabel="Học Thuật" />
}

// Bài viết được dựng lần đầu khi có người mở, sau đó lưu cache (làm mới mỗi 60 giây)
export const revalidate = 60
export async function generateStaticParams() { return [] }
