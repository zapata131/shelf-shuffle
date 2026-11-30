import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    // Card artwork is fetched through the image optimizer at widths 828 and 1080,
    // which are Next.js defaults. Keep results cached for 31 days.
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cf.geekdo-images.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
