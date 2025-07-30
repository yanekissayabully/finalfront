// src/services/category.service.ts
import {
  Category,
  CategoryFilters,
  CategoryListItem,
  CategoryWelcome,
  FilteredData,
} from "@/types/category";
import {
  ProductShort,
  PaginatedProducts,
  ProductsWithLength,
} from "@/types/product";
import axios from "axios";
import { CACHE_CONFIG, createCacheConfig } from "@/lib/cache-config";

const API_URL = process.env.NEXT_PUBLIC_API_DOMAIN;

export async function getCategories(): Promise<Category[]> {
  try {
    const response = await fetch(`${API_URL}/catalog/categories/`, 
      createCacheConfig(CACHE_CONFIG.TAGS.CATEGORIES, CACHE_CONFIG.REVALIDATE.CATEGORIES)
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Ошибка при загрузке категорий:", error);
    throw new Error("Не удалось получить список категорий");
  }
}

// Получить одну категорию по slug
export const getCategoryBySlug = async (
  slug: string
): Promise<Category | null> => {
  try {
    const categories = await getCategories();
    return categories.find((category) => category.slug === slug) || null;
  } catch (error) {
    console.error("Ошибка при получении категории по slug:", error);
    return null;
  }
};

export const getProductsByCategorySlug = async (
  slug: string
): Promise<ProductShort[]> => {
  try {
    const response = await axios.get<ProductShort[]>(
      `${API_URL}/catalog/categories/${slug}/`
    );
    return response.data;
  } catch (error) {
    console.error("Ошибка при получении товаров категории:", error);
    throw new Error("Не удалось получить категорию");
  }
};

export const getCategoryListingBySlug = async (
  slug: string,
  currentPage: number
): Promise<CategoryListItem | null> => {
  try {
    const response = await fetch(
      `${API_URL}/catalog/categories/${slug}/listing/`,
      createCacheConfig(CACHE_CONFIG.TAGS.CATEGORY(slug), CACHE_CONFIG.REVALIDATE.CATEGORIES)
    );
    
    if (!response.ok) {
      console.error(`Ошибка HTTP: ${response.status}`);
      return null;
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(
      `Ошибка при получении товаров категории:${currentPage}`,
      error
    );
    return null;
  }
};

export const applyFilters = async (
  filterData: FilteredData,
  categorySlug: string,
  currentPage: number
): Promise<ProductsWithLength | null> => {
  try {
    const minPrice = filterData.priceFrom?.split(" ")[0].replace(/\s/g, "");
    const maxPrice = filterData.priceTo?.split(" ")[0].replace(/\s/g, "");
    const materialId = filterData.selectedMaterialId
      ? filterData.selectedMaterialId
      : "";
    const colorId = filterData.color ? filterData.color : "";
    let tags = "";
    filterData.activeTagIds?.map((item, idx) => {
      tags += "tags=" + item;
      if (idx !== (filterData.activeTagIds?.length ?? 0) - 1) {
        tags += "&";
      }
    });
    const response = await axios.get<PaginatedProducts>(
      `${API_URL}/catalog/categories/${categorySlug}/listing/filters/?${tags}&min_price=${minPrice}&max_price=${maxPrice}&material=${materialId}&color=${colorId}&page=${currentPage}`
    );

    const ans = response.data.results;
    // Return type: { products: ProductShort[]; products_length: number }
    return { products: ans, products_length: response.data.count };
  } catch (err) {
    console.error("Ошибка при получении товаров при фильтрации:", err);
    return null;
  }
};

export const getWelcomeCategories = async (): Promise<CategoryWelcome[]> => {
  try {
    const response = await axios.get<CategoryWelcome[]>(
      `${API_URL}/catalog/home/categories/`
    );
    return response.data;
  } catch (err) {
    console.error("Ошибка при получении товаров категории:", err);
    return [];
  }
};

export const getCategoryFilters = async (): Promise<CategoryFilters | null> => {
  try {
    const response = await fetch(
      `${API_URL}/catalog/categories/listing/filters/attributes/`,
      createCacheConfig(CACHE_CONFIG.TAGS.CATEGORY_FILTERS, CACHE_CONFIG.REVALIDATE.FILTERS)
    );
    
    if (!response.ok) {
      console.error(`Ошибка HTTP при получении фильтров: ${response.status}`);
      return null;
    }
    
    const data = await response.json();
    return data;
  } catch (err) {
    console.error("Ошибка при получении фильтров категории:", err);
    return null;
  }
};
