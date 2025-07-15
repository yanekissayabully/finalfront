// src/lib/cache-config.ts

export const CACHE_CONFIG = {
  // Время кеширования для разных типов данных (в секундах)
  REVALIDATE: {
    CATEGORIES: 86400, // 24 часа
    PRODUCTS: 3600, // 1 час
    FILTERS: 86400, // 24 часа
    HOME: 3600, // 1 час
  },

  // Теги для инвалидации кеша
  TAGS: {
    CATEGORIES: "categories",
    CATEGORY_FILTERS: "category-filters",
    CATEGORY: (slug: string) => `category-${slug}`,
    PRODUCTS: "products",
    PRODUCT: (slug: string) => `product-${slug}`,
    HOME: "home",
  },

  // Настройки fetch для статической генерации
  STATIC_FETCH_CONFIG: {
    cache: "force-cache" as const,
    next: {
      revalidate: 86400, // По умолчанию 24 часа
    },
  },

  // Настройки для ISR
  ISR_CONFIG: {
    revalidate: 86400, // 24 часа
  },
} as const;

// Утилита для создания конфигурации fetch с кешированием
export function createCacheConfig(tag: string, revalidate?: number) {
  return {
    cache: "force-cache" as const,
    next: {
      revalidate: revalidate || CACHE_CONFIG.REVALIDATE.CATEGORIES,
      tags: [tag],
    },
  };
}
