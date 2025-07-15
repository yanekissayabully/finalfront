"use client";

import { Suspense, lazy, useState, useEffect } from "react";
import dynamic from "next/dynamic";

// Динамический импорт с отключением SSR
const ProductSceneConfigurator = dynamic(
  () => import("./ProductSceneConfigurator"),
  {
    ssr: false,
    loading: () => <div>Загрузка 3D модели...</div>,
  }
);

interface SafeProductSceneProps {
  modelUrl: string;
  part?: string;
  selectedColor?: string;
}

export default function SafeProductScene({
  modelUrl,
  part,
  selectedColor,
}: SafeProductSceneProps) {
  const [hasError, setHasError] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <div>Загрузка...</div>;
  }

  if (hasError) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "400px",
          background: "#f5f5f5",
          borderRadius: "8px",
          flexDirection: "column",
        }}
      >
        <p>Ошибка загрузки 3D модели</p>
        <button
          onClick={() => setHasError(false)}
          style={{
            padding: "8px 16px",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            marginTop: "8px",
          }}
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  try {
    return (
      <Suspense fallback={<div>Загрузка 3D модели...</div>}>
        <ProductSceneConfigurator
          modelUrl={modelUrl}
          part={part}
          selectedColor={selectedColor}
        />
      </Suspense>
    );
  } catch (error) {
    console.error("Ошибка 3D компонента:", error);
    setHasError(true);
    return null;
  }
}
