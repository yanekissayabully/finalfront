import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 - Страница не найдена | Leka Beauty",
  description:
    "Запрашиваемая страница не найдена. Вернитесь на главную страницу Leka Beauty.",
};

export default function NotFound() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        textAlign: "center",
        padding: "2rem",
      }}
    >
      <h1 style={{ fontSize: "3rem", marginBottom: "1rem", color: "#333" }}>
        404
      </h1>
      <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem", color: "#666" }}>
        Страница не найдена
      </h2>
      <p style={{ fontSize: "1rem", marginBottom: "2rem", color: "#888" }}>
        Извините, но запрашиваемая страница не существует.
      </p>
      <Link
        href="/"
        style={{
          padding: "0.75rem 1.5rem",
          backgroundColor: "#000",
          color: "white",
          textDecoration: "none",
          borderRadius: "4px",
          transition: "background-color 0.3s",
        }}
      >
        Вернуться на главную
      </Link>
    </div>
  );
}
