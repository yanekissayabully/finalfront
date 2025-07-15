// src/components/layout/Header/HeaderWrapper.tsx
import { getCategories } from "@/services/category.service";
import { Category } from "@/types/category";
import HeaderClient from "./HeaderClient";

type HeaderWrapperProps = {
  isBlur?: boolean;
};

// Включаем статическое кеширование для Header
export const revalidate = 86400; // 24 часа

export default async function HeaderWrapper({
  isBlur = false,
}: HeaderWrapperProps) {
  // Получаем категории на этапе сборки с кешированием
  let categories: Category[] = [];

  try {
    categories = await getCategories();
  } catch (error) {
    console.error("Ошибка загрузки категорий в Header:", error);
    // В случае ошибки работаем с пустым массивом
    categories = [];
  }

  return <HeaderClient categories={categories} isBlur={isBlur} />;
}
