// src/lib/revalidate.ts
import { revalidateTag } from 'next/cache';

export async function revalidateCategories() {
  revalidateTag('categories');
  revalidateTag('category-filters');
}

export async function revalidateCategory(slug: string) {
  revalidateTag(`category-${slug}`);
}

export async function revalidateAllCache() {
  revalidateTag('categories');
  revalidateTag('category-filters');
  // Можно добавить другие теги по мере необходимости
}
