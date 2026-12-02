/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  webpack: (config) => {
    config.cache = false;
    return config;
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
