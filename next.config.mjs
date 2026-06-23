/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'ejiprmvfpsptheyhbmts.supabase.co' },
    ],
  },
};

export default nextConfig;
