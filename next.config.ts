import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  transpilePackages: ['reactflow'],
  // Turbopack configuration (Next.js 16+)
  turbopack: {},
};

export default nextConfig;
