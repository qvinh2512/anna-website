// Đầu trang dùng chung cho các trang chuyên mục
export default function PageHeader({ kicker, title, em, intro, color = 'text-rose-500', aside }: {
  kicker: string; title: string; em?: string; intro?: string; color?: string; aside?: React.ReactNode
}) {
  return (
    <header className="border-b border-gray-200/70 bg-gradient-to-b from-white to-[#fffbf5]">
      <div className="max-w-6xl mx-auto px-6 pt-14 pb-10 lg:pt-20 lg:pb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className={`${color} text-xs tracking-[0.25em] uppercase mb-4`}>{kicker}</p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl text-gray-900 leading-tight" style={{ fontFamily: "'Playfair Display',serif" }}>
            {title} {em && <em>{em}</em>}
          </h1>
          {intro && <p className="text-gray-500 mt-4 leading-relaxed">{intro}</p>}
        </div>
        {aside && <div className="flex-shrink-0">{aside}</div>}
      </div>
    </header>
  )
}
