/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@tabby/types"],
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
