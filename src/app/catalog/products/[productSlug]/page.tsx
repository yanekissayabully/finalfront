// app/catalog/products/[productSlug]/page.tsx

import { getProductBySlug, getAllProducts } from "@/services/product.service";
import { getCategories } from "@/services/category.service";
import ProductDetail from "./ProductDetail";
import { Metadata } from "next";
import { Suspense } from "react";

type PageProps = {
  params: {
    productSlug: string;
  };
};

// Включаем статическую генерацию
export const revalidate = 86400; // Ревалидация раз в сутки

// Генерируем статические пути для всех товаров
export async function generateStaticParams() {
  try {
    const products = await getAllProducts();

    return products.map((product) => ({
      productSlug: product.slug,
    }));
  } catch (error) {
    console.error("Ошибка генерации статических путей для товаров:", error);
    return [];
  }
}

// Генерируем метаданные для каждого товара
export async function generateMetadata({
  params,
}: {
  params: { productSlug: string };
}): Promise<Metadata> {
  try {
    const { productSlug } = await params;
    const product = await getProductBySlug(productSlug);

    if (!product) {
      return {
        title: "Товар не найден | Leka Beauty",
        description: "Запрашиваемый товар не найден.",
      };
    }

    return {
      title: `${product.name} | Leka Beauty`,
      description:
        product.description ||
        `${product.name} - качественный товар от Leka Beauty. Купить с доставкой.`,
      openGraph: {
        title: `${product.name} | Leka Beauty`,
        description:
          product.description ||
          `${product.name} - качественный товар от Leka Beauty. Купить с доставкой.`,
        url: `/catalog/products/${productSlug}`,
        type: "website",
        images:
          product.images && product.images.length > 0
            ? [
                {
                  url: product.images[0].image,
                  width: 800,
                  height: 600,
                  alt: product.images[0].alt || product.name,
                },
              ]
            : [],
      },
      keywords: [
        product.name,
        "Leka Beauty",
        "косметика",
        "красота",
        product.category,
      ],
    };
  } catch (error) {
    console.error("Ошибка генерации метаданных для товара:", error);
    return {
      title: "Товар | Leka Beauty",
      description: "Качественные товары для красоты от Leka Beauty",
    };
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { productSlug } = await params;

  // Получаем данные товара и категории для Header
  const [productData, headerCategories] = await Promise.all([
    getProductBySlug(productSlug),
    getCategories(),
  ]);

  if (!productData) {
    return <div>Товар не найден</div>;
  }

  return (
    <Suspense fallback={<div>Загрузка товара...</div>}>
      <ProductDetail
        product={productData}
        headerCategories={headerCategories}
      />
    </Suspense>
  );
}
