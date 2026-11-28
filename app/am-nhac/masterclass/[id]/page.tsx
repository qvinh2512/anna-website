// Đường dẫn cũ — chuyển về trang Masterclass chung
import { redirect } from 'next/navigation'

export default function OldMasterclassRoute({ params }: { params: { id: string } }) {
  redirect(`/masterclass/${params.id}`)
}
