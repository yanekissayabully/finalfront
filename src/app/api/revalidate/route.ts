// src/app/api/revalidate/route.ts
import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

export async function POST(request: NextRequest) {
  try {
    const { tags, secret } = await request.json();

    // Проверяем секретный ключ для безопасности
    if (secret !== process.env.REVALIDATE_SECRET) {
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
    }

    // Инвалидируем указанные теги
    if (tags && Array.isArray(tags)) {
      tags.forEach((tag: string) => {
        revalidateTag(tag);
      });
    } else {
      // Инвалидируем все основные теги
      revalidateTag("categories");
      revalidateTag("category-filters");
      revalidateTag("products");
    }

    return NextResponse.json({
      message: "Cache revalidated successfully",
      revalidated: true,
      now: Date.now(),
    });
  } catch (error) {
    console.error("Revalidation error:", error);
    return NextResponse.json(
      { message: "Error revalidating cache" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message:
      "Revalidation endpoint is active. Use POST method with secret and tags.",
  });
}
