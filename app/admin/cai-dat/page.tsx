'use client'
import { useState, useEffect } from 'react'
import { createClient } from '../../lib/supabase/client'
import { refreshSite } from '@/lib/refresh-site'

type Settings = Record<string, string>

const SECTIONS = [
  {
    id: 'profile',
    title: '👤 Thông tin cá nhân',
    desc: 'Hiển thị ở đầu trang chủ và footer',
    fields: [
      { key: 'hero_subtitle', label: 'Dòng nhỏ đầu trang chủ (gõ có dấu)', placeholder: 'Nhật ký · Âm nhạc · Nghệ thuật' },
      { key: 'tagline', label: 'Tagline (dưới tên ở footer)', placeholder: 'Violinist • Young Artist' },
      { key: 'bio',     label: 'Tiểu sử ngắn (footer)',       placeholder: 'Hành trình âm nhạc, nghệ thuật và sự trưởng thành của một cô bé tài năng.' },
    ]
  },
  {
    id: 'contact',
    title: '📬 Thông tin liên hệ',
    desc: 'Hiển thị ở phần Liên hệ trong footer (số điện thoại không hiển thị công khai để bảo vệ Anna)',
    fields: [
      { key: 'email', label: 'Email',       placeholder: 'contact@annaduyenan.info' },
    ]
  },
  {
    id: 'stats',
    title: '📊 Thống kê & mốc thời gian',
    desc: 'Tuổi, lớp, năm Nhạc viện, số năm violin và số Masterclass được TỰ TÍNH mỗi năm học (từ tháng 9). Chỉ cần nhập mốc gốc một lần.',
    fields: [
      { key: 'nhacvien_start_year', label: 'Năm vào Nhạc viện (năm nhất)',  placeholder: '2025' },
      { key: 'lop_2025',            label: 'Lớp ở năm học 2025–2026',       placeholder: '6' },
      { key: 'violin_start_year',   label: 'Năm bắt đầu học violin',        placeholder: '2022' },
      { key: 'stat_tranh',          label: 'Số tranh triển lãm (nhập tay)', placeholder: '64' },
    ]
  },
  {
    id: 'video',
    title: '🎬 Video nổi bật',
    desc: 'Video phát trực tiếp ở trang chủ và trang English. Dán link YouTube, để trống thì dùng video mặc định.',
    fields: [
      { key: 'featured_video_url',   label: 'Link YouTube',  placeholder: 'https://youtu.be/QAIPDAqVjkY' },
      { key: 'featured_video_title', label: 'Tên bài',       placeholder: 'Concerto in A minor Mov.1 – Antonio Vivaldi' },
    ]
  },
  {
    id: 'social',
    title: '🔗 Mạng xã hội',
    desc: 'Link các trang mạng xã hội của Anna',
    fields: [
      { key: 'social_youtube',  label: 'YouTube',  placeholder: 'https://youtube.com/@AnnaDuyenAn' },
      { key: 'social_facebook', label: 'Facebook', placeholder: 'https://facebook.com/anna.duyen.an' },
    ]
  },
  {
    id: 'dreams',
    title: '💭 Ô mơ ước trang chủ',
    desc: 'Nội dung khi click vào Violin, Hội họa, Que sera sera',
    fields: [
      { key: 'dream_violin_title',  label: 'Tiêu đề Violin',        placeholder: '🎻 Violin — Đam mê từ tiếng đàn đầu tiên' },
      { key: 'dream_violin_body',   label: 'Nội dung Violin',        placeholder: 'Mô tả về violin...' },
      { key: 'dream_hoihoa_title',  label: 'Tiêu đề Hội họa',       placeholder: '🎨 Hội họa — Thế giới màu sắc của Anna' },
      { key: 'dream_hoihoa_body',   label: 'Nội dung Hội họa',       placeholder: 'Mô tả về hội họa...' },
      { key: 'dream_quesera_title', label: 'Tiêu đề Que sera sera',  placeholder: '🦷 Que sera sera — Ước mơ Bác sỹ Nha khoa' },
      { key: 'dream_quesera_body',  label: 'Nội dung Que sera sera', placeholder: 'Mô tả về ước mơ...' },
    ]
  },
  {
    id: 'menu',
    title: '📋 Tên các chuyên mục',
    desc: 'Đổi tên hiển thị trên menu và trang chủ',
    fields: [
      { key: 'menu_nhatky',    label: 'Nhật ký',    placeholder: 'Nhật ký' },
      { key: 'menu_amnhac',    label: 'Âm nhạc',    placeholder: 'Âm nhạc' },
      { key: 'menu_nghethuat', label: 'Nghệ thuật', placeholder: 'Nghệ thuật' },
      { key: 'menu_hocthuat',  label: 'Học thuật',  placeholder: 'Học thuật' },
      { key: 'menu_banbe',     label: 'Bạn bè',     placeholder: 'Bạn bè' },
      { key: 'menu_xahoi',     label: 'Xã hội',     placeholder: 'Xã hội' },
    ]
  },
  {
    id: 'theme',
    title: '🎨 Theme màu',
    desc: 'Màu chủ đạo của trang web',
    fields: [
      { key: 'theme_color', label: 'Màu chủ đạo', placeholder: 'rose' },
    ]
  },
]

const THEME_COLORS = [
  { key: 'rose',    label: 'Hồng',       bg: 'bg-rose-500' },
  { key: 'amber',   label: 'Vàng',       bg: 'bg-amber-500' },
  { key: 'emerald', label: 'Xanh lá',    bg: 'bg-emerald-500' },
  { key: 'blue',    label: 'Xanh dương', bg: 'bg-blue-500' },
  { key: 'purple',  label: 'Tím',        bg: 'bg-purple-500' },
  { key: 'violet',  label: 'Tím đậm',    bg: 'bg-violet-500' },
]

export default function CaiDatPage() {
  const supabase = createClient()
  const [settings, setSettings] = useState<Settings>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  useEffect(() => {
    supabase.from('site_settings').select('key,value')
      .then(({ data }) => {
        if (data) {
          const map: Settings = {}
          data.forEach(d => { map[d.key] = d.value || '' })
          setSettings(map)
        }
        setLoading(false)
      })
  }, [])

  const saveSection = async (sectionId: string, keys: string[]) => {
    setSaving(sectionId)
    for (const key of keys) {
      await supabase.from('site_settings')
        .upsert({ key, value: settings[key] || '', updated_at: new Date().toISOString() })
    }
    setSaving(null)
    setSaved(sectionId)
    refreshSite()
    setTimeout(() => setSaved(null), 2000)
  }

  if (loading) return <div className="py-24 text-center text-gray-400">Đang tải...</div>

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold mb-2" style={{fontFamily:"'Playfair Display',serif"}}>
        Cài đặt trang
      </h1>
      <p className="text-gray-400 text-sm mb-8">Tùy chỉnh nội dung và giao diện trang web của Anna</p>

      <div className="space-y-6">
        {SECTIONS.map(section => (
          <div key={section.id} className="bg-white rounded-2xl border p-6">
            <div className="mb-4">
              <h2 className="font-semibold text-gray-800 mb-1">{section.title}</h2>
              <p className="text-xs text-gray-400">{section.desc}</p>
            </div>

            {section.id === 'theme' ? (
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wide mb-3">Chọn màu chủ đạo</label>
                <div className="flex flex-wrap gap-3 mb-4">
                  {THEME_COLORS.map(color => (
                    <button key={color.key} type="button"
                      onClick={() => setSettings(prev => ({ ...prev, theme_color: color.key }))}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all ${
                        settings['theme_color'] === color.key
                          ? 'border-gray-800 shadow-md scale-105'
                          : 'border-gray-200 hover:border-gray-400'
                      }`}>
                      <div className={`w-4 h-4 rounded-full ${color.bg}`} />
                      <span className="text-sm">{color.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {section.fields.map(field => (
                  <div key={field.key}>
                    <label className="block text-xs text-gray-400 uppercase tracking-wide mb-1">
                      {field.label}
                    </label>
                    {field.key.endsWith('_body') || field.key === 'bio' || field.key === 'bio_en' ? (
                      <textarea rows={3}
                        value={settings[field.key] || ''}
                        onChange={e => setSettings(prev => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:border-rose-300 resize-none" />
                    ) : (
                      <input type="text"
                        value={settings[field.key] || ''}
                        onChange={e => setSettings(prev => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:border-rose-300" />
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
              <button
                onClick={() => saveSection(section.id, section.fields.map(f => f.key))}
                disabled={saving === section.id}
                className="px-5 py-2 bg-rose-500 text-white rounded-full text-sm hover:bg-rose-600 disabled:opacity-60 transition-colors">
                {saving === section.id ? '⏳ Đang lưu...' : '💾 Lưu'}
              </button>
              {saved === section.id && (
                <span className="text-green-500 text-sm">✅ Đã lưu!</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}