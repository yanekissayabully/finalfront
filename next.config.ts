import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Добавляем standalone для Docker
  output: "standalone",
  staticPageGenerationTimeout: 300,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "leka-beauty-backend-bucket.s3.eu-north-1.amazonaws.com",
        pathname: "**",
      },
    ],
  },
  // Включаем статическую оптимизацию
  experimental: {
    optimizePackageImports: ["@/components", "@/lib"],
  },
  // Оптимизации для производительности
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  // Настройки кеширования
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=31536000, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
