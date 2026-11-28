// Gọi sau khi lưu trong trang quản trị để trang công khai cập nhật ngay
export function refreshSite() {
  fetch('/api/revalidate', { method: 'POST' }).catch(() => {})
}
