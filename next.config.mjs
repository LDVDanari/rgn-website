/** @type {import('next').NextConfig} */
const nextConfig = {
  // Docker/Coolify builds set BUILD_STANDALONE=1. Netlify uses its own Next.js runtime.
  ...(process.env.BUILD_STANDALONE === '1' ? { output: 'standalone' } : {}),
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'avatars.steamstatic.com' },
      { protocol: 'https', hostname: 'avatars.akamai.steamstatic.com' },
      { protocol: 'https', hostname: 'steamcdn-a.akamaihd.net' },
    ],
  },
};

export default nextConfig;
