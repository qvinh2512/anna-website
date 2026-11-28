/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' }],
    formats: ['image/webp'],
    minimumCacheTTL: 31536000,
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [384],
  },
}

export default nextConfig