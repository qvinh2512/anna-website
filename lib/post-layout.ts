// Kiểu bố cục bài viết — lưu kèm trong tags dưới dạng "layout:<tên>" (không hiện ra ngoài)

export type PostLayout = 'classic' | 'magazine' | 'split' | 'minimal' | 'gallery'

export const LAYOUTS: { key: PostLayout; name: string; desc: string }[] = [
  { key: 'classic',  name: 'Cổ điển',  desc: 'Ảnh bìa lớn phía trên, chữ ở giữa' },
  { key: 'magazine', name: 'Tạp chí',  desc: 'Ảnh tràn màn hình, tiêu đề nằm trên ảnh' },
  { key: 'split',    name: 'Chia đôi', desc: 'Ảnh một bên, tiêu đề một bên' },
  { key: 'minimal',  name: 'Tối giản', desc: 'Chỉ chữ, ảnh xếp cuối bài' },
  { key: 'gallery',  name: 'Album ảnh', desc: 'Ảnh là chính, ít chữ' },
]

const PREFIX = 'layout:'

export function getLayout(tags?: string[] | null): PostLayout {
  const t = (tags || []).find(x => x.startsWith(PREFIX))
  const v = t?.slice(PREFIX.length) as PostLayout | undefined
  return v && LAYOUTS.some(l => l.key === v) ? v : 'classic'
}

// Kiểu hiển thị phần ảnh của bài: lưới ảnh hoặc album lật trang — lưu trong tags dạng "photos:book"
export type PhotoStyle = 'grid' | 'book'
const PHOTO_PREFIX = 'photos:'

export function getPhotoStyle(tags?: string[] | null): PhotoStyle {
  return (tags || []).includes(PHOTO_PREFIX + 'book') ? 'book' : 'grid'
}

export function visibleTags(tags?: string[] | null): string[] {
  return (tags || []).filter(t => !t.startsWith(PREFIX) && !t.startsWith(PHOTO_PREFIX))
}

export function withLayout(tags: string[], layout: PostLayout, photos: PhotoStyle = 'grid'): string[] {
  return [...visibleTags(tags), PREFIX + layout, ...(photos === 'book' ? [PHOTO_PREFIX + 'book'] : [])]
}
