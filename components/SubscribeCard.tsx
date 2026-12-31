import { site } from "@/site.config";
import styles from "./SubscribeCard.module.css";

export function SubscribeCard({ title = "订阅更新" }: { title?: string }) {
  return (
    <aside className={styles.card} aria-label={title}>
      <div>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.text}>新文章会第一时间出现在 RSS 里，也可以在 GitHub 上找到我。</p>
      </div>
      <div className={styles.actions}>
        <a className="btn btn-ink" href="/feed.xml">
          订阅 RSS
        </a>
        <a className="btn" href={`https://github.com/${site.github}`} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </div>
    </aside>
  );
}
