import { cacheLife } from "next/cache";
import { site } from "@/site.config";
import styles from "./SiteFooter.module.css";

async function getYear(): Promise<number> {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await getYear();
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.row}`}>
        <p>
          © {year} {site.author} · 用 Next.js 构建
        </p>
        <p className={styles.links}>
          <a href="/feed.xml">RSS</a>
          <a href={`https://github.com/${site.github}`} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}
