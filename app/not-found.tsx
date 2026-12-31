import type { Metadata } from "next";
import Link from "next/link";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "页面不存在",
};

export default function NotFound() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <p className={`label ${styles.code}`}>404</p>
        <h1 className={styles.title}>这一页不存在</h1>
        <p className={styles.text}>可能是链接写错了，或者文章已经被移走。</p>
        <Link className="btn btn-ink" href="/">
          回到首页
        </Link>
      </div>
    </div>
  );
}
