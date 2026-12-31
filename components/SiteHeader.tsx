import Link from "next/link";
import { site } from "@/site.config";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  return (
    <header className={styles.top}>
      <div className={`wrap ${styles.bar}`}>
        <Link href="/" className={styles.brand}>
          <span className={styles.logo} aria-hidden="true">
            {site.author.slice(0, 1)}
          </span>
          <span>{site.name}</span>
        </Link>
        <nav className={styles.nav} aria-label="主导航">
          <Link href="/#browse">文章</Link>
          <Link href="/about">关于</Link>
          <a href="/feed.xml">RSS</a>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
