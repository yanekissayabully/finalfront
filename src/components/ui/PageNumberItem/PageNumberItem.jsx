import styles from "./PageNumberItem.module.css";

export default function PageNumberItem({ pageNumber, isSelected }) {
  return (
    <div
      className={[
        styles.item__content,
        isSelected ? styles.item__content_selected : "",
      ].join(" ")}
    >
      {pageNumber}
    </div>
  );
}

export { default as PageNumberItem } from "./PageNumberItem";
