import type { Metadata } from "next";
import { CategoryDoors } from "@/components/home/CategoryDoors";
import { CategoryFilterProvider } from "@/components/home/CategoryFilter";
import { PostBrowser } from "@/components/home/PostBrowser";
import type { CategoryOption } from "@/components/home/types";
import { SubscribeCard } from "@/components/SubscribeCard";
import { getPosts } from "@/lib/content";
import { categories, site } from "@/site.config";
import styles from "./page.module.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const posts = await getPosts();
  const shownCategories: CategoryOption[] = categories
    .map((c) => ({ ...c, count: posts.filter((p) => p.category === c.slug).length }))
    .filter((c) => c.count > 0);

  return (
    <CategoryFilterProvider>
      <section className={styles.hero}>
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <p className={`label ${styles.kicker}`}>
              {posts.length > 0 ? `共 ${posts.length} 篇 · 最近发布于 ${posts[0].date}` : "还没有文章"}
            </p>
            <h1 className={styles.title}>{site.name}</h1>
            <p className={styles.intro}>{site.intro}</p>
            <div className={styles.actions}>
              <a className="btn btn-ink" href="#browse">
                浏览全部文章 ↓
              </a>
              <a className="btn" href="/feed.xml">
                订阅 RSS
              </a>
            </div>
          </div>
          <CategoryDoors categories={shownCategories} />
        </div>
      </section>

      <PostBrowser posts={posts} categories={shownCategories} />

      <section className={`wrap ${styles.about}`} aria-labelledby="about-title">
        <div className={styles.aboutCard}>
          <img
            className={styles.avatar}
            src={`https://github.com/${site.github}.png?size=160`}
            alt=""
            width={72}
            height={72}
            loading="lazy"
          />
          <div className={styles.aboutText}>
            <h2 id="about-title">关于我</h2>
            <p>{site.bio}</p>
          </div>
          <a className="btn" href="/about">
            更多关于我 →
          </a>
        </div>
      </section>

      <div className={`wrap ${styles.subscribe}`}>
        <SubscribeCard />
      </div>
    </CategoryFilterProvider>
  );
}
