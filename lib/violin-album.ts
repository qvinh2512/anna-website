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
  /** 'contain' = hiện trọn ảnh (poster, giấy chứng nhận); mặc định cắt vừa khung */
  fit?: 'cover' | 'contain'
}

export type ViolinAlbumContent = {
  /** Phiên bản nội dung mặc định. Khi code có album mới hơn bản đang lưu, album mới được dùng. */
  version?: number
  title: string
  titleEn: string
  pages: ViolinAlbumPage[]
}

/** Tăng số này mỗi khi cập nhật album mặc định trong code */
export const VIOLIN_ALBUM_VERSION = 2

const P = '/album/'

export const DEFAULT_VIOLIN_ALBUM: ViolinAlbumContent = {
  version: VIOLIN_ALBUM_VERSION,
  title: 'Hành trình của Anna',
  titleEn: "Anna's Journey",
  pages: [
    {
      id: 'intro',
      kind: 'intro',
      year: '2023 — 2026',
      title: 'Hành trình âm nhạc',
      titleEn: 'A musical journey',
      detail: 'Từ lần đầu xa nhà dự trại hè nhạc cụ dây đến những sân khấu ở Đà Lạt, Sài Gòn và Singapore — từng buổi tập, cuộc thi và đêm diễn đã giúp Anna lớn lên cùng cây đàn.',
      detailEn: 'From her first time away from home at a string camp to stages in Da Lat, Saigon and Singapore — every lesson, competition and concert has helped Anna grow up with her violin.',
      image: P + '00-buoi-dau.jpg',
      alt: 'Anna lúc nhỏ tập đàn violin ở nhà',
      altEn: 'Young Anna practising the violin at home',
    },
    {
      id: 'trang-vo-2022',
      kind: 'story',
      year: '19.03.2022',
      title: 'Trang vở đầu tiên',
      titleEn: 'The first notebook page',
      detail: 'Một trang vở vẽ cây đàn violin, ghi tên từng bộ phận: cần đàn, ngựa đàn, dây đàn… Những nét vẽ nhỏ mở đầu cho cả một hành trình.',
      detailEn: 'A notebook page with a drawing of the violin and the name of each part — scroll, bridge, strings… Small sketches that opened a whole journey.',
      image: P + '01-trang-vo-2022.jpg',
      alt: 'Trang vở vẽ cây đàn violin ngày 19.3.2022',
      altEn: 'Notebook sketch of a violin, 19 March 2022',
    },
    {
      id: 'sos-2023',
      kind: 'story',
      year: 'Hè 2023',
      title: 'Mùa hè đầu tiên xa nhà',
      titleEn: 'The first summer away from home',
      detail: 'Hồi hộp qua vòng phỏng vấn, Anna lần đầu dự trại hè Slide on Strings ở Đà Lạt — cũng là lần đầu con xa nhà lâu như vậy. Tiết mục violin: “Danse de l’ours”.',
      detailEn: 'After a nervous interview, Anna joined Slide on Strings in Da Lat for the first time — her longest time away from home. Her violin piece: “Danse de l’ours”.',
      image: P + '02-sos-2023.jpg',
      alt: 'Anna cùng các bạn tập luyện tại trại hè Slide on Strings 2023',
      altEn: 'Anna rehearsing with friends at Slide on Strings 2023',
    },
    {
      id: 'vcmf-2024',
      kind: 'story',
      year: 'Tháng 3/2024',
      title: 'Lễ hội Âm nhạc Cổ điển Việt Nam',
      titleEn: 'Vietnam Classical Music Festival',
      detail: 'Anna biểu diễn violin tại Đà Lạt trong lễ hội hưởng ứng danh hiệu Thành phố sáng tạo âm nhạc của UNESCO.',
      detailEn: 'Anna performed the violin in Da Lat at the festival celebrating the city’s title as a UNESCO Creative City of Music.',
      image: P + '03-vcmf-dalat-2024.jpg',
      alt: 'Anna mặc váy trắng cầm đàn violin bên cây đàn piano tại Đà Lạt',
      altEn: 'Anna in a white dress holding her violin beside a piano in Da Lat',
    },
    {
      id: 'mc-poiget-2024-04',
      kind: 'story',
      year: '13.04.2024',
      title: 'Masterclass đầu tiên',
      titleEn: 'The first masterclass',
      detail: 'Buổi học với nghệ sĩ violin Christophe Poiget — lần đầu Anna được một nghệ sĩ châu Âu trực tiếp chỉnh từng ngón đàn, từng đường vĩ.',
      detailEn: 'A lesson with violinist Christophe Poiget — the first time a European artist worked with Anna on every finger and every bow stroke.',
      image: P + '04-mc-poiget-042024.jpg',
      alt: 'Thầy Christophe Poiget hướng dẫn Anna trong lớp masterclass',
      altEn: 'Christophe Poiget teaching Anna in a masterclass',
    },
    {
      id: 'muc-vu-2024',
      kind: 'story',
      year: '23.05.2024',
      title: '“Dòng sông xanh”',
      titleEn: '“The Blue Danube”',
      detail: 'Độc tấu tại buổi hội luận “Hiệp hành Chăm sóc Môi sinh”, đệm piano: chị Hoàng Yến. Giá micro tuột giữa bài, Anna vẫn bình tĩnh bắt nhịp và đàn tiếp.',
      detailEn: 'A solo at the “Journeying Together for Environmental Care” forum, with Hoàng Yến at the piano. When the mic stand slipped mid-piece, Anna calmly picked up the beat and played on.',
      image: P + '05-muc-vu-2024.jpg',
      alt: 'Anna bên bảng chương trình hội thảo tại Trung tâm Mục vụ TGP Sài Gòn',
      altEn: 'Anna beside the forum banner at the Saigon Archdiocese Pastoral Centre',
    },
    {
      id: 'sos-2024',
      kind: 'story',
      year: 'Hè 2024',
      title: 'Trở lại Đà Lạt',
      titleEn: 'Back to Da Lat',
      detail: 'Năm nay được “vào thẳng”, Anna tự soạn hành lý, chuẩn bị quà cho các bạn. Chín ngày trại khép lại bằng flashmob ở quảng trường Lâm Viên và hòa nhạc tại Nhà hát Đà Lạt.',
      detailEn: 'Accepted straight in this time, Anna packed her own bags and gifts for friends. Nine days of camp ended with a flashmob at Lam Vien Square and a concert at Da Lat Opera House.',
      image: P + '06-sos-2024.jpg',
      alt: 'Dàn nhạc trại hè biểu diễn tại Nhà hát Đà Lạt',
      altEn: 'The camp orchestra on stage at Da Lat Opera House',
    },
    {
      id: 'mc-poiget-2024-12',
      kind: 'story',
      year: 'Tháng 12/2024',
      title: 'Gặp lại thầy Poiget',
      titleEn: 'Meeting Mr Poiget again',
      detail: 'Lớp masterclass thứ hai với nghệ sĩ Christophe Poiget, tám tháng sau buổi học đầu tiên.',
      detailEn: 'A second masterclass with Christophe Poiget, eight months after the first.',
      image: P + '07-mc-poiget-122024.jpg',
      alt: 'Anna trong lớp masterclass với thầy Christophe Poiget tháng 12/2024',
      altEn: 'Anna in a masterclass with Christophe Poiget, December 2024',
    },
    {
      id: 'mc-felix-2025',
      kind: 'story',
      year: '18.03.2025',
      title: 'Masterclass với thầy Felix',
      titleEn: 'Masterclass with Dr Felix Olschofka',
      detail: 'Tháng 3 là tháng đặc biệt: sinh nhật, gây quỹ cho Saigon Children’s Charity, lần đầu làm MC ở trường — và hai buổi masterclass violin.',
      detailEn: 'March was a special month: a birthday, fundraising for Saigon Children’s Charity, a first time as school MC — and two violin masterclasses.',
      image: P + '08-mc-felix-2025.jpg',
      alt: 'Thầy Felix Olschofka hướng dẫn Anna',
      altEn: 'Dr Felix Olschofka coaching Anna',
    },
    {
      id: 'giai-2025',
      kind: 'story',
      year: 'Tháng 3/2025',
      title: 'Hai lá thư từ xa',
      titleEn: 'Two letters from afar',
      detail: 'Honorable Mention violin tại Chiang Mai Ginastera International Music Festival, gửi bài dự thi bằng video. Ngày 22/03, Giải Bạc piano tại Chicago International Music Competition.',
      detailEn: 'An Honorable Mention in violin at the Chiang Mai Ginastera International Music Festival, by video audition. On 22 March, a Silver Prize in piano at the Chicago International Music Competition.',
      image: P + '09-chiangmai-2025.jpg',
      alt: 'Giấy chứng nhận Honorable Mention của Chiang Mai Ginastera International Music Festival 2025',
      altEn: 'Honorable Mention certificate, Chiang Mai Ginastera International Music Festival 2025',
      fit: 'contain',
    },
    {
      id: 'mc-addison-2025',
      kind: 'story',
      year: '26.03.2025',
      title: 'Masterclass với thầy Addison',
      titleEn: 'Masterclass with Addison Teng',
      detail: 'Buổi học thứ hai trong tháng, với nghệ sĩ violin Addison Teng.',
      detailEn: 'The second lesson of the month, with violinist Addison Teng.',
      image: P + '10-mc-addison-2025.jpg',
      alt: 'Anna đàn violin trước thầy Addison Teng',
      altEn: 'Anna playing for Addison Teng',
    },
    {
      id: 'kuchler-2025',
      kind: 'story',
      year: '30.03.2025',
      title: 'Lần đầu solo tại Dinh Độc Lập',
      titleEn: 'First solo at Independence Palace',
      detail: 'Được thầy cô tin tưởng, động viên, Anna độc tấu Concertino của Küchler trong buổi ra mắt sản phẩm Routine — khoảnh khắc đáng nhớ nhất của tháng 3.',
      detailEn: 'Trusted and encouraged by her teachers, Anna played Küchler’s Concertino at the Routine launch — the most memorable moment of March.',
      image: P + '11-kuchler-2025.jpg',
      alt: 'Anna độc tấu violin trên sân khấu ngoài trời',
      altEn: 'Anna playing a violin solo on an outdoor stage',
    },
    {
      id: 'sos-2025',
      kind: 'story',
      year: 'Hè 2025',
      title: 'Mùa hè thứ ba',
      titleEn: 'A third summer',
      detail: 'Được chọn qua vòng xét tuyển bằng video, Anna trở lại Slide on Strings và cùng các bạn bước lên sân khấu “Dance on Strings”.',
      detailEn: 'Selected through a video audition, Anna returned to Slide on Strings and took the “Dance on Strings” stage with her friends.',
      image: P + '12-sos-2025.jpg',
      alt: 'Anna cầm hoa trước phông sân khấu Dance on Strings',
      altEn: 'Anna holding flowers in front of the Dance on Strings backdrop',
    },
    {
      id: 'gaf-2025',
      kind: 'story',
      year: 'Tháng 8/2025',
      title: 'Một tuần ở Singapore',
      titleEn: 'A week in Singapore',
      detail: 'Global Arts Festival 2025 của Global Strings Federation: Anna biểu diễn cùng các bạn tại Jewel Changi, sau nhiều buổi “vỡ bài” từ Đà Lạt về đến Sài Gòn.',
      detailEn: 'Global Arts Festival 2025 by the Global Strings Federation: Anna performed with friends at Jewel Changi after many rehearsals from Da Lat to Saigon.',
      image: P + '13-gaf-singapore-2025.jpg',
      alt: 'Anna mang hộp đàn trong chuyến đi Singapore',
      altEn: 'Anna carrying her violin case on the Singapore trip',
    },
    {
      id: 'nhac-vien-2025',
      kind: 'story',
      year: '2025',
      title: 'Cánh cửa Nhạc viện',
      titleEn: 'The Conservatory doors',
      detail: 'Anna trúng tuyển Nhạc viện TP. Hồ Chí Minh, chuyên ngành violin hệ Trung cấp 9 năm, với điểm thi 8/10.',
      detailEn: 'Anna was admitted to the Ho Chi Minh City Conservatory of Music, 9-year violin programme, with an entrance score of 8/10.',
      image: P + '14-thi-nhac-vien-2025.jpg',
      alt: 'Anna xem lại giấy tờ trước giờ thi Nhạc viện',
      altEn: 'Anna checking her papers before the Conservatory exam',
    },
    {
      id: 'vimaf-2025',
      kind: 'story',
      year: '13.12.2025',
      title: 'Huy chương Bạc VIMAF',
      titleEn: 'VIMAF Silver Medal',
      detail: 'Huy chương Bạc violin tại Vietnam International Music & Art Festival.',
      detailEn: 'Silver Medal in violin at the Vietnam International Music & Art Festival.',
      image: P + '15-vimaf-2025.jpg',
      alt: 'Anna biểu diễn violin trên sân khấu VIMAF 2025',
      altEn: 'Anna performing on the VIMAF 2025 stage',
    },
    {
      id: 'mc-poiget-2025-12',
      kind: 'story',
      year: '22.12.2025',
      title: 'Lần thứ ba với thầy Poiget',
      titleEn: 'A third lesson with Mr Poiget',
      detail: 'Khép lại năm 2025 bằng lớp masterclass thứ ba với nghệ sĩ Christophe Poiget.',
      detailEn: 'Closing 2025 with a third masterclass with Christophe Poiget.',
      image: P + '16-mc-poiget-122025.jpg',
      alt: 'Thầy Christophe Poiget hướng dẫn Anna tháng 12/2025',
      altEn: 'Christophe Poiget coaching Anna, December 2025',
    },
    {
      id: 'mc-2026',
      kind: 'story',
      year: 'Xuân 2026',
      title: 'Những người thầy mùa xuân',
      titleEn: 'Teachers of spring',
      detail: 'Ngày 28/03 gặp lại thầy Addison Teng, ngày 24/04 học masterclass với thầy Nguyễn Hữu Nguyên.',
      detailEn: 'On 28 March Anna met Addison Teng again; on 24 April she had a masterclass with Nguyễn Hữu Nguyên.',
      image: P + '17-mc-2026.jpg',
      alt: 'Thầy Nguyễn Hữu Nguyên hướng dẫn Anna',
      altEn: 'Nguyễn Hữu Nguyên coaching Anna',
    },
    {
      id: 'sos-2026',
      kind: 'story',
      year: '26.07.2026',
      title: 'Slide on Strings dành tặng Đà Lạt',
      titleEn: 'Slide on Strings — for Da Lat',
      detail: 'Trở lại Nhà hát Đà Lạt trong dàn nhạc dây gần 60 thành viên, cùng NSND Ngô Hoàng Quân, NSND Trần Thị Mơ, Lê Minh Hiền, Phạm Vũ Thiên Bảo và Christophe Poiget.',
      detailEn: 'Back at Da Lat Opera House in a string orchestra of nearly 60, with Ngô Hoàng Quân, Trần Thị Mơ, Lê Minh Hiền, Phạm Vũ Thiên Bảo and Christophe Poiget.',
      image: P + '18-sos-2026.jpg',
      alt: 'Poster của Anna cho đêm hòa nhạc Slide on Strings 26.07.2026',
      altEn: 'Anna’s poster for the Slide on Strings concert, 26 July 2026',
      fit: 'contain',
    },
    {
      id: 'outro',
      kind: 'intro',
      year: 'Hành trình còn tiếp',
      title: '“Mình đã cố hết sức, vậy là đủ.”',
      titleEn: '“We tried our best, and that is enough.”',
      detail: 'Câu hai ba con vẫn nói với nhau sau mỗi lần lên sân khấu. Những trang tiếp theo, Anna sẽ viết tiếp.',
      detailEn: 'What Anna and her dad tell each other after every performance. The next pages are Anna’s to write.',
      image: '',
      alt: '',
      altEn: '',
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
    && (value.fit === undefined || value.fit === 'cover' || value.fit === 'contain')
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

  const version = typeof parsed.version === 'number' ? parsed.version : 1
  return { version, title: parsed.title, titleEn: parsed.titleEn, pages }
}

/**
 * Chọn album để hiển thị: bản đã lưu trong Admin nếu nó cùng đời hoặc mới hơn album trong code;
 * nếu bản lưu cũ hơn (hoặc lỗi / chưa có) thì dùng album mặc định mới nhất.
 */
export function resolveViolinAlbum(value?: string | null): ViolinAlbumContent {
  if (!value) return DEFAULT_VIOLIN_ALBUM
  const saved = parseViolinAlbum(value)
  if (!saved || (saved.version ?? 1) < VIOLIN_ALBUM_VERSION) return DEFAULT_VIOLIN_ALBUM
  return saved
}
