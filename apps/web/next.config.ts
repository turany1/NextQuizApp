import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:3001/api/:path*",
      },
      {
        source: "/trpc/:path*",
        destination: "http://localhost:3001/trpc/:path*",
      },
    ];
  },
};

export default nextConfig;
