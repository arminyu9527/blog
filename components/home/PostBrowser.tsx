"use client";

import { useEffect, useRef, useState } from "react";
import { PostCard } from "@/components/PostCard";
import type { PostMeta } from "@/lib/content";
import { useCategoryFilter } from "./CategoryFilter";
import { ALL, type CategoryOption } from "./types";
import styles from "./PostBrowser.module.css";

export function PostBrowser({ posts, categories }: { posts: PostMeta[]; categories: CategoryOption[] }) {
  const { category, setCategory } = useCategoryFilter();
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // 按 / 聚焦搜索框（正在输入时不拦截）
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      event.preventDefault();
      searchRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const names = new Map(categories.map((c) => [c.slug, c.name]));
  const keyword = query.trim().toLowerCase();
  const shown = posts.filter(
    (p) =>
      (category === ALL || p.category === category) &&
      (keyword === "" || `${p.title}\n${p.summary}`.toLowerCase().includes(keyword)),
  );

  return (
    <section id="browse" className={styles.browse} aria-labelledby="browse-title">
      <div className="wrap">
        <h2 id="browse-title" className={styles.heading}>
          全部文章
        </h2>
        <div className={styles.controls}>
          <div className={styles.chips} role="group" aria-label="按分类筛选">
            <button type="button" className="chip" aria-pressed={category === ALL} onClick={() => setCategory(ALL)}>
              全部<em>{posts.length}</em>
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                className="chip"
                aria-pressed={category === c.slug}
                onClick={() => setCategory(c.slug)}
              >
                {c.name}
                <em>{c.count}</em>
              </button>
            ))}
          </div>
          <label className={styles.search}>
            <span className="visually-hidden">搜索文章</span>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索标题或摘要"
              aria-label="搜索文章"
              autoComplete="off"
            />
            <kbd aria-hidden="true">/</kbd>
          </label>
        </div>

        {shown.length > 0 ? (
          <ul className={styles.grid}>
            {shown.map((post) => (
              <li key={post.slug}>
                <PostCard post={post} categoryName={names.get(post.category) ?? post.category} />
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty} role="status">
            {posts.length === 0 ? "还没有文章。" : "没有匹配的文章，换个关键词或分类试试。"}
          </p>
        )}
      </div>
    </section>
  );
}
