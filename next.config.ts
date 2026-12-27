import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 0,
    localPatterns: [{ pathname: "/images/**" }],
  },
};

export default nextConfig;
