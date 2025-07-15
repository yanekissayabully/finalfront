// src/app/addresses/page.tsx
import { getCategories } from "@/services/category.service";
import { Category } from "@/types/category";
import AddressesClient from "./AddressesClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Контакты и адреса филиалов | Leka Beauty",
  description:
    "Адреса и контакты филиалов Leka Beauty в Алматы, Астане и Шымкенте. Найдите ближайший к вам салон красоты.",
};

// Включаем статическую генерацию
export const revalidate = 86400; // Ревалидация раз в сутки

export default async function AddressesPage() {
  // Получаем категории для Header
  let headerCategories: Category[] = [];

  try {
    headerCategories = await getCategories();
  } catch (error) {
    console.error("Ошибка загрузки категорий:", error);
    headerCategories = [];
  }

  return <AddressesClient headerCategories={headerCategories} />;
}
