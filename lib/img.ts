// Thu nhỏ ảnh từ Supabase đúng kích thước hiển thị (qua bộ tối ưu ảnh của Next/Vercel)
// w phải là một trong: 384, 640, 828, 1200, 1920
export function img(url: string | undefined | null, w: 384 | 640 | 828 | 1200 | 1920 = 828) {
  if (!url) return ''
  if (!url.includes('.supabase.co/storage/')) return url
  return `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=78`
}
