// services/product.service.ts
import { Product, ProductShort } from "@/types/product";
// import axios from "axios";
import { CACHE_CONFIG, createCacheConfig } from "@/lib/cache-config";

const API_URL = process.env.NEXT_PUBLIC_API_DOMAIN;

export const getAllProducts = async (): Promise<ProductShort[]> => {
  try {
    const response = await fetch(
      `${API_URL}/catalog/products/`,
      createCacheConfig(
        CACHE_CONFIG.TAGS.PRODUCTS,
        CACHE_CONFIG.REVALIDATE.PRODUCTS
      )
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Ошибка при получении списка товаров:", error);
    throw error;
  }
};

export const getProductBySlug = async (
  slug: string
): Promise<Product | null> => {
  try {
    const response = await fetch(
      `${API_URL}/catalog/products/${slug}/`,
      createCacheConfig(
        CACHE_CONFIG.TAGS.PRODUCT(slug),
        CACHE_CONFIG.REVALIDATE.PRODUCTS
      )
    );

    if (!response.ok) {
      console.error(`Ошибка HTTP: ${response.status}`);
      return null;
    }

    const data = await response.json();
    return data;
  } catch (err) {
    console.error("Product not found:", err);
    return null;
  }
};

export const getAllProductSlugs = async (): Promise<{ slug: string }[]> => {
  try {
    const products = await getAllProducts();
    return products.map((product) => ({ slug: product.slug }));
  } catch (error) {
    console.error("Ошибка при получении slugs товаров:", error);
    return [];
  }
};
