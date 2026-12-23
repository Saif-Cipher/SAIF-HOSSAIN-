import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Serve local 1920x1080 WebP posters and portrait directly without proxy bottleneck
    unoptimized: true,
  },
  poweredByHeader: false,
};

export default nextConfig;
