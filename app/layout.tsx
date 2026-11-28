import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  title: 'Anna Duyên An',
  description: 'Hành trình âm nhạc - nghệ thuật - trưởng thành của Anna Duyên An',
  icons: {
    icon: '/favicon.ico',
  },
}

// Trang công khai được dựng sẵn, làm mới tối đa mỗi 60 giây
export const revalidate = 60

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-[#fdfaf5] dark:bg-gray-950 text-gray-900 dark:text-gray-100">
        <Navbar />
        
        <main className="pt-16">
          {children}
        </main>

        <Footer />
        <Toaster position="top-center" />
      </body>
    </html>
  )
}
