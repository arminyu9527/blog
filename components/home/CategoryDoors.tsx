"use client";

import { useCategoryFilter } from "./CategoryFilter";
import type { CategoryOption } from "./types";
import styles from "./CategoryDoors.module.css";

export function CategoryDoors({ categories }: { categories: CategoryOption[] }) {
  const { setCategory } = useCategoryFilter();
  if (categories.length === 0) return null;

  return (
    <div className={styles.doors} role="group" aria-label="按分类浏览">
      {categories.map((c) => (
        <button
          key={c.slug}
          type="button"
          className={`${styles.door} lift-card`}
          data-category={c.slug}
          onClick={() => {
            setCategory(c.slug);
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            document.getElementById("browse")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
          }}
        >
          <b className={styles.name}>{c.name}</b>
          <small className={styles.desc}>{c.description}</small>
          <span className={`label ${styles.count}`}>{c.count} 篇</span>
        </button>
      ))}
    </div>
  );
}
