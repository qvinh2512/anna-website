import AdminNav from '@/components/AdminNav'

// Khu quản trị luôn tải mới, không lưu cache
export const dynamic = 'force-dynamic'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      <AdminNav />
      <div className="flex-1 min-w-0 p-4 sm:p-6 md:p-8">
        {children}
      </div>
    </div>
  )
}
