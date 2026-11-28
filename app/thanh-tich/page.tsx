// Đường dẫn cũ — chuyển sang trang Ghi nhận
import { redirect } from 'next/navigation'

export default function OldRoute() {
  redirect('/ghi-nhan')
}
