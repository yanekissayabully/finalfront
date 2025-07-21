/** @type {import('next').NextConfig} */
const nextConfig = {
  // Добавляем standalone для Docker
  output: "standalone",
  staticPageGenerationTimeout: 300,
  images: {
    domains: ['leka-beauty-backend.s3.eu-north-1.amazonaws.com'],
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
    removeConsole: true, // Убираем console.log в продакшене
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
