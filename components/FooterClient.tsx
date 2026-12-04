'use client';
// Phần hiển thị chân trang — tự đổi chữ khi xem trang tiếng Anh (/en)
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Tiểu sử: nếu admin đã gõ Enter thì xuống hàng đúng chỗ đó;
// nếu chưa, tự xuống hàng trước chữ "và" / "and" cuối cùng (vd: "…nghệ thuật / và sự trưởng thành của Anna")
function splitBio(text: string): string[] {
  if (text.includes('\n')) return text.split('\n').map(t => t.trim()).filter(Boolean)
  const m = text.match(/^(.*)\s(và|and)\s(.+)$/)
  return m ? [m[1].replace(/,\s*$/, ''), `${m[2]} ${m[3]}`] : [text]
}

export default function FooterClient({ settings }: { settings: Record<string, string> }) {
  const pathname = usePathname() || '/';
  const en = pathname === '/en' || pathname.startsWith('/en/');
  return (
    <footer className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-950 border-t border-gray-200 dark:border-gray-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          
          {/* Brand + Bio */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 via-violet-500 to-purple-600 rounded-3xl flex items-center justify-center text-white font-bold text-3xl shadow-inner">
                A
              </div>
              <div>
                <div className="text-3xl font-semibold tracking-tight">Anna Duyên An</div>
                <div className="text-sm text-pink-600 dark:text-pink-400">
                  {settings.tagline || "Violinist • Young Artist"}
                </div>
              </div>
            </div>
            
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-md leading-relaxed">
              {splitBio(en ? (settings.bio_en || "A journey through music, art and growing up.") : (settings.bio || "Hành trình âm nhạc, nghệ thuật và sự trưởng thành của Anna")).map((line, i) => (
                <span key={i} className="block">{line}</span>
              ))}
            </p>
            
            <div className="mt-6 text-xs uppercase tracking-widest text-gray-500">
              {en ? 'Born 2014' : 'Sinh năm 2014'}
            </div>
          </div>

          {/* Khám phá */}
          <div className="md:col-span-3">
            <h4 className="font-semibold mb-6 text-lg">{en ? 'Explore' : 'Khám phá'}</h4>
            {/* Chia 2 cột cho cân đối */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-[15px] text-gray-600 dark:text-gray-400">
              <Link href="/nhat-ky" className="hover:text-pink-600 transition-colors block">{en ? 'Diary' : (settings.menu_nhatky || "Nhật Ký")}</Link>
              <Link href="/am-nhac" className="hover:text-pink-600 transition-colors block">{en ? 'Music' : (settings.menu_amnhac || "Âm Nhạc")}</Link>
              <Link href="/nghe-thuat" className="hover:text-pink-600 transition-colors block">{en ? 'Art' : (settings.menu_nghethuat || "Nghệ Thuật")}</Link>
              <Link href="/hoc-thuat" className="hover:text-pink-600 transition-colors block">{en ? 'Studies' : (settings.menu_hocthuat || "Học thuật")}</Link>
              <Link href="/masterclass" className="hover:text-pink-600 transition-colors block">Masterclass</Link>
              <Link href={en ? '/en/milestones' : '/ghi-nhan'} className="hover:text-pink-600 transition-colors block">{en ? 'Milestones' : 'Ghi nhận'}</Link>
              <Link href={en ? '/' : '/en'} className="hover:text-pink-600 transition-colors block">{en ? 'Tiếng Việt' : 'English'}</Link>
            </div>
          </div>

          {/* Liên hệ */}
          <div className="md:col-span-2">
            <h4 className="font-semibold mb-6 text-lg">{en ? 'Contact' : 'Liên hệ'}</h4>
            <div className="space-y-3 text-[15px]">
              <p>
                <a href={`mailto:${settings.email || "contact@annaduyenan.info"}`} className="text-gray-900 dark:text-white hover:text-pink-600 transition-colors break-all">
                  {settings.email || "contact@annaduyenan.info"}
                </a>
              </p>
            </div>
          </div>

          {/* Theo dõi */}
          <div className="md:col-span-3">
            <h4 className="font-semibold mb-6 text-lg">{en ? 'Follow Anna' : 'Theo dõi Anna'}</h4>
            <div className="flex flex-wrap gap-2">
              {[
                ['YouTube', settings.social_youtube || 'https://www.youtube.com/@AnnaDuyenAn', 'hover:bg-red-500 hover:border-red-500'],
                ['Facebook', settings.social_facebook, 'hover:bg-blue-600 hover:border-blue-600'],
                ['Instagram', settings.social_instagram, 'hover:bg-pink-500 hover:border-pink-500'],
              ].filter(([, url]) => url).map(([name, url, hov]) => (
                <a key={name} href={url} target="_blank" rel="noopener"
                  className={`text-sm px-4 py-2 rounded-full border border-gray-200 dark:border-gray-700 hover:text-white transition-colors ${hov}`}>
                  {name}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-800 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Anna Duyên An · {en ? 'All rights reserved' : 'Bảo lưu mọi quyền'}
        </div>
      </div>
    </footer>
  );
}
