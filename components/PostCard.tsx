import Link from "next/link";
import type { PostMeta } from "@/lib/content";
import styles from "./PostCard.module.css";

export function PostCard({ post, categoryName }: { post: PostMeta; categoryName: string }) {
  return (
    <Link href={`/posts/${post.slug}`} className={`${styles.card} lift-card`} data-category={post.category}>
      <span className={`label ${styles.band}`}>
        <span>{categoryName}</span>
        {post.draft && <span className={styles.draft}>草稿</span>}
      </span>
      <span className={styles.body}>
        <h3 className={styles.title}>{post.title}</h3>
        <span className={styles.summary}>{post.summary}</span>
      </span>
      <span className={styles.foot}>
        <span>
          {post.date} · {post.readingMinutes} 分钟
        </span>
        <span className={styles.arrow} aria-hidden="true">
          →
        </span>
      </span>
    </Link>
  );
}
