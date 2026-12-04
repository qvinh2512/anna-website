export type AlbumPageKind = 'intro' | 'story'

export type ViolinAlbumPage = {
  id: string
  kind: AlbumPageKind
  year: string
  title: string
  titleEn: string
  detail: string
  detailEn: string
  image: string
  alt: string
  altEn: string
}

export type ViolinAlbumContent = {
  title: string
  titleEn: string
  pages: ViolinAlbumPage[]
}

export const DEFAULT_VIOLIN_ALBUM: ViolinAlbumContent = {
  title: 'Những năm đầu cùng violin',
  titleEn: 'The early years with violin',
  pages: [
    {
      id: 'intro',
      kind: 'intro',
      year: '2023 — 2025',
      title: 'Những bước đầu tiên',
      titleEn: 'The first steps',
      detail: 'Từ lần đầu tham gia Slide on Strings đến những sân khấu đầu tiên cùng dàn nhạc.',
      detailEn: 'From the first Slide on Strings summer camp to the first orchestral stages.',
      image: '',
      alt: '',
      altEn: '',
    },
    {
      id: 'sos-2023',
      kind: 'story',
      year: '2023',
      title: 'Mùa hè đầu tiên',
      titleEn: 'The first summer',
      detail: 'Lần đầu tham gia trại hè Slide on Strings. Anna biểu diễn tác phẩm “Danse de l’ours”.',
      detailEn: 'Anna joined Slide on Strings summer camp for the first time and performed “Danse de l’ours”.',
      image: '/ghi-nhan-sos-2023.jpg',
      alt: 'Anna cùng các bạn trong buổi biểu diễn trại hè Slide on Strings 2023',
      altEn: 'Anna and fellow musicians at the 2023 Slide on Strings summer camp',
    },
    {
      id: 'sos-2024',
      kind: 'story',
      year: '2024',
      title: 'Trở lại Đà Lạt',
      titleEn: 'Back to Da Lat',
      detail: 'Mùa hè thứ hai học tập và biểu diễn cùng dàn nhạc trại hè tại Nhà hát Đà Lạt.',
      detailEn: 'Her second summer learning and performing with the camp orchestra at Da Lat Opera House.',
      image: '/ghi-nhan-sos-2024.jpg',
      alt: 'Dàn nhạc biểu diễn tại Nhà hát Đà Lạt',
      altEn: 'The orchestra performing at Da Lat Opera House',
    },
    {
      id: 'sos-2025',
      kind: 'story',
      year: '2025',
      title: 'Mùa hè thứ ba',
      titleEn: 'A third summer',
      detail: 'Được chọn qua vòng xét tuyển bằng video, Anna tiếp tục học tập và sinh hoạt cùng những người bạn yêu nhạc cụ dây.',
      detailEn: 'Selected through a video audition, Anna returned to learn and spend time with fellow string players.',
      image: '/ghi-nhan-sos-2025.jpg',
      alt: 'Anna tại trại hè Slide on Strings 2025',
      altEn: 'Anna at the 2025 Slide on Strings summer camp',
    },
  ],
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isAlbumPage(value: unknown): value is ViolinAlbumPage {
  if (!isRecord(value)) return false
  return typeof value.id === 'string'
    && value.id.trim().length > 0
    && (value.kind === 'intro' || value.kind === 'story')
    && typeof value.year === 'string'
    && typeof value.title === 'string'
    && value.title.trim().length > 0
    && typeof value.titleEn === 'string'
    && typeof value.detail === 'string'
    && typeof value.detailEn === 'string'
    && typeof value.image === 'string'
    && typeof value.alt === 'string'
    && typeof value.altEn === 'string'
}

export function parseViolinAlbum(value: string): ViolinAlbumContent | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(value)
  } catch {
    return null
  }

  if (!isRecord(parsed)
    || typeof parsed.title !== 'string'
    || parsed.title.trim().length === 0
    || typeof parsed.titleEn !== 'string'
    || !Array.isArray(parsed.pages)
    || parsed.pages.length === 0) {
    return null
  }

  const pages = parsed.pages.filter(isAlbumPage)
  if (pages.length !== parsed.pages.length) return null
  if (new Set(pages.map(page => page.id)).size !== pages.length) return null

  return { title: parsed.title, titleEn: parsed.titleEn, pages }
}
