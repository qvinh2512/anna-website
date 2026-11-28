// Danh sách thành tích của Anna — dùng chung cho trang Ghi nhận (VI) và trang English.
// Muốn thêm thành tích mới: chép một khối { ... } và sửa nội dung. Mục mới nhất để trên cùng.

export type Achievement = {
  date: string        // hiển thị tiếng Việt, ví dụ '13.12.2025'
  dateEn: string      // hiển thị tiếng Anh, ví dụ 'Dec 2025'
  year: number
  type: 'award' | 'study' | 'community' | 'performance'
  title: string
  titleEn: string
  detail: string
  detailEn: string
  image?: string      // ảnh trong thư mục public, ví dụ '/thanh-tich-dalat.jpg'
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    date: '26.07.2026', dateEn: 'Jul 2026', year: 2026, type: 'performance',
    title: 'Biểu diễn cùng Slide on Strings tại Nhà hát Đà Lạt',
    titleEn: 'Performing with Slide on Strings at Da Lat Opera House',
    detail: 'Đêm nhạc Slide on Strings tại Đà Lạt Opera House',
    detailEn: 'Slide on Strings concert at Da Lat Opera House',
  },
  {
    date: '13.12.2025', dateEn: 'Dec 2025', year: 2025, type: 'award',
    title: 'Huy chương Bạc — Violin',
    titleEn: 'Silver Award — Violin',
    detail: 'Vietnam International Music & Art Festival (VIMAF)',
    detailEn: 'Vietnam International Music & Art Festival (VIMAF)',
  },
  {
    date: '2025', dateEn: '2025', year: 2025, type: 'study',
    title: 'Đỗ Nhạc viện TP. Hồ Chí Minh',
    titleEn: 'Admitted to the Ho Chi Minh City Conservatory of Music',
    detail: 'Khoa Violin, hệ Trung cấp 9 năm, điểm thi tuyển 8/10',
    detailEn: 'Violin Department, 9-year program — entrance exam score 8/10',
    image: '/thanh-tich-nhacvien.jpg',
  },
  {
    date: 'Hè 2025', dateEn: 'Summer 2025', year: 2025, type: 'study',
    title: 'Trại hè Slide on Strings 2025 — lần thứ ba',
    titleEn: 'Slide on Strings Summer Camp 2025 — third year',
    detail: 'Được chọn qua vòng xét tuyển bằng video; học tập và sinh hoạt cùng các bạn yêu nhạc cụ dây',
    detailEn: 'Selected through a video audition; learning and living together with young string players',
    image: '/ghi-nhan-sos-2025.jpg',
  },
  {
    date: '22.03.2025', dateEn: 'Mar 2025', year: 2025, type: 'award',
    title: 'Giải Bạc — Piano',
    titleEn: 'Silver Award — Piano',
    detail: 'Chicago International Music Competition and Festival',
    detailEn: 'Chicago International Music Competition and Festival',
  },
  {
    date: '03.2025', dateEn: 'Mar 2025', year: 2025, type: 'award',
    title: 'Bằng khen danh dự — Violin',
    titleEn: 'Honorable Mention — Violin',
    detail: 'Chiang Mai Ginastera International Music Festival',
    detailEn: 'Chiang Mai Ginastera International Music Festival',
  },
  {
    date: 'Hè 2024', dateEn: 'Summer 2024', year: 2024, type: 'study',
    title: 'Trại hè Slide on Strings 2024 — lần thứ hai',
    titleEn: 'Slide on Strings Summer Camp 2024 — second year',
    detail: 'Học và biểu diễn cùng dàn nhạc trại hè, Nhà hát Đà Lạt',
    detailEn: 'Learning and performing with the camp orchestra, Da Lat Opera House',
    image: '/ghi-nhan-sos-2024.jpg',
  },
  {
    date: '10–17.03.2024', dateEn: 'Mar 2024', year: 2024, type: 'community',
    title: 'Biểu diễn violin — 10 năm UNESCO vinh danh Đà Lạt',
    titleEn: 'Violin performance — 10th anniversary of Da Lat as a UNESCO Creative City',
    detail: 'Chương trình kỷ niệm 10 năm UNESCO công nhận Đà Lạt là Thành phố Sáng tạo',
    detailEn: "Celebration of UNESCO's recognition of Da Lat as a Creative City",
    image: '/thanh-tich-dalat.jpg',
  },
  {
    date: '28.01.2024', dateEn: 'Jan 2024', year: 2024, type: 'community',
    title: 'Triển lãm tranh từ thiện "Tết yêu thương, Xuân chia sẻ"',
    titleEn: 'Charity art exhibition "Tet Yeu Thuong, Xuan Chia Se"',
    detail: 'Triển lãm tranh sơn dầu cá nhân cùng Give.Asia, gây quỹ hỗ trợ nạn nhân chất độc da cam',
    detailEn: 'Solo oil-painting exhibition with Give.Asia, raising funds for Agent Orange victims',
  },
  {
    date: 'Hè 2023', dateEn: 'Summer 2023', year: 2023, type: 'study',
    title: 'Trại hè Slide on Strings 2023 — lần đầu tham gia',
    titleEn: 'Slide on Strings Summer Camp 2023 — first year',
    detail: 'Biểu diễn tác phẩm “Danse de l’ours”',
    detailEn: 'Performed “Danse de l’ours”',
    image: '/ghi-nhan-sos-2023.jpg',
  },
]

export const TYPE_LABEL = {
  award:     { vi: 'Giải thưởng', en: 'Award',     icon: '🏆', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  study:     { vi: 'Học tập',     en: 'Education', icon: '🎓', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  performance: { vi: 'Biểu diễn', en: 'Performance', icon: '🎻', color: 'bg-rose-50 text-rose-700 border-rose-200' },
  community: { vi: 'Cộng đồng',   en: 'Community', icon: '🤝', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
}
