import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Development optimizations
  experimental: {
    // Faster compilation
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
  // Faster builds in development
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // Reduce compilation overhead
  typescript: {
    // Disable type checking during development for faster builds
    ignoreBuildErrors: process.env.NODE_ENV === 'development',
  },
  eslint: {
    // Disable ESLint during development builds
    ignoreDuringBuilds: process.env.NODE_ENV === 'development',
  },
};

export default nextConfig;
