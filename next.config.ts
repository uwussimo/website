import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // dashboard uploads: photos are shrunk in the browser first, this is
    // headroom for several at once
    serverActions: { bodySizeLimit: "12mb" },
    // vercel restored this cache and shipped an old globals.css, so every
    // build starts clean
    turbopackFileSystemCacheForBuild: false,
  },
  async redirects() {
    return [
      { source: "/projects", destination: "/startups", permanent: true },
      { source: "/work", destination: "/about#experience", permanent: true },
      { source: "/talks", destination: "/about#talks", permanent: true },
    ];
  },
};

export default nextConfig;
