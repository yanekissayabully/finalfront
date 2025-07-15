import {
  applyFilters,
  getCategoryFilters,
  getCategoryListingBySlug,
  getCategories,
} from "@/services/category.service";
import CategoryPageClient from "./CategoryPageClient";
import parseFiltersFromUrl from "@/utils/parseFiltersFromUrl";
import { Suspense } from "react";
import { Metadata } from "next";

type PageProps = {
  params: {
    categorySlug: string;
  };
  searchParams: {
    page?: string;
    filtered?: string;
  };
};

// Включаем статическую генерацию
export const revalidate = 86400; // Ревалидация раз в сутки (24 часа)

// Генерируем статические пути для всех категорий
export async function generateStaticParams() {
  try {
    const API_URL = process.env.NEXT_PUBLIC_API_DOMAIN;
    const response = await fetch(`${API_URL}/catalog/home/categories/`, {
      cache: "force-cache",
    });

    if (!response.ok) {
      return [];
    }

    const categories = await response.json();

    return categories.map((category: { slug: string }) => ({
      categorySlug: category.slug,
    }));
  } catch (error) {
    console.error("Ошибка генерации статических путей:", error);
    return [];
  }
}

// Генерируем метаданные для каждой категории
export async function generateMetadata({
  params,
}: {
  params: { categorySlug: string };
}): Promise<Metadata> {
  try {
    const { categorySlug } = await params;
    const categoryData = await getCategoryListingBySlug(categorySlug, 1);

    if (!categoryData) {
      return {
        title: "Категория не найдена | Leka Beauty",
        description: "Запрашиваемая категория не найдена.",
      };
    }

    return {
      title: `${categoryData.name} | Leka Beauty`,
      description: `Каталог товаров категории ${categoryData.name}. Лучшие предложения и новинки в Leka Beauty.`,
      openGraph: {
        title: `${categoryData.name} | Leka Beauty`,
        description: `Каталог товаров категории ${categoryData.name}. Лучшие предложения и новинки в Leka Beauty.`,
        url: `/catalog/categories/${categorySlug}`,
        type: "website",
      },
    };
  } catch (error) {
    console.error("Ошибка генерации метаданных:", error);
    return {
      title: "Каталог | Leka Beauty",
      description: "Каталог товаров Leka Beauty",
    };
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps) {
  const { categorySlug } = await params;
  const searchParamsResolved = await searchParams;
  const { filtered, page } = searchParamsResolved;
  const currentPage = parseInt(page || "1", 10);

  // Получаем данные на этапе сборки с кешированием
  const [categoryData, categoryFilters, headerCategories] = await Promise.all([
    getCategoryListingBySlug(categorySlug, currentPage),
    getCategoryFilters(),
    getCategories(),
  ]);

  if (!categoryData) {
    return <div>Категория не найдена</div>;
  }

  const parsedFilters = parseFiltersFromUrl(filtered);

  const filteredResult = Object.keys(parsedFilters).length
    ? await applyFilters(parsedFilters, categorySlug, currentPage)
    : {
        products: categoryData.products,
        products_length: categoryData.products.length,
      };

  const products = filteredResult?.products || [];
  const products_length = filteredResult?.products_length ?? products.length;

  return (
    <Suspense fallback={<div>Загрузка...</div>}>
      <CategoryPageClient
        category={categoryData}
        products={products || []}
        currentPage={currentPage}
        categoryFilters={categoryFilters}
        categorySlug={categoryData.slug}
        initialFilters={parsedFilters}
        products_length={products_length}
        headerCategories={headerCategories}
      />
    </Suspense>
  );
}
