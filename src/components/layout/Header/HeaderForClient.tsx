"use client";

import { useEffect, useState } from "react";
import HeaderClient from "./HeaderClient";
import { Category } from "@/types/category";
import { getCategories } from "@/services/category.service";

export default function HeaderForClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Ошибка загрузки категорий:", error);
        setCategories([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadCategories();
  }, []);

  if (isLoading) {
    return (
      <header style={{ height: "80px", background: "#fff" }}>
        Загрузка...
      </header>
    );
  }

  return <HeaderClient categories={categories} />;
}
