import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MdxContent } from "@/components/MdxContent";
import { SubscribeCard } from "@/components/SubscribeCard";
import { formatDateLong } from "@/lib/format";
import { getPost, getPosts, PLACEHOLDER_SLUG } from "@/lib/content";
import { categories } from "@/site.config";
import styles from "./post.module.css";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const posts = await getPosts();
  if (posts.length === 0) return [{ slug: PLACEHOLDER_SLUG }];
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  { params }: { params: Params },
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const { title, summary, date, updated } = post.meta;
  // 这里设置了 openGraph，会整个覆盖父级的 openGraph，所以要把全站分享图带上
  const images = (await parent).openGraph?.images ?? [];
  return {
    title,
    description: summary,
    alternates: { canonical: `/posts/${slug}` },
    openGraph: {
      type: "article",
      title,
      description: summary,
      url: `/posts/${slug}`,
      publishedTime: date,
      modifiedTime: updated ?? undefined,
      images,
    },
  };
}

export default function PostPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className={styles.fallback} aria-busy="true" />}>
      <PostArticle params={params} />
    </Suspense>
  );
}

async function PostArticle({ params }: { params: Params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const { meta, body, older, newer } = post;
  const categoryName = categories.find((c) => c.slug === meta.category)?.name ?? meta.category;

  return (
    <div className={styles.page}>
      <Link href="/#browse" className={styles.back}>
        ← 全部文章
      </Link>

      <article>
        <header className={styles.head} data-category={meta.category}>
          <p className={`label ${styles.kind}`}>
            <span>{categoryName}</span>
            {meta.draft && <span className={styles.draft}>草稿</span>}
          </p>
          <h1 className={styles.title}>{meta.title}</h1>
          <p className={styles.meta}>
            <span>
              发布于 <time dateTime={meta.date}>{formatDateLong(meta.date)}</time>
            </span>
            {meta.updated && (
              <span>
                更新于 <time dateTime={meta.updated}>{formatDateLong(meta.updated)}</time>
              </span>
            )}
            <span>阅读约 {meta.readingMinutes} 分钟</span>
          </p>
        </header>

        <p className={styles.lede}>{meta.summary}</p>

        <MdxContent source={body} />
      </article>

      {(older || newer) && (
        <nav className={styles.adjacent} aria-label="相邻文章">
          {older ? (
            <Link href={`/posts/${older.slug}`} className={`${styles.older} lift-card`}>
              <span className="label">← 较早一篇</span>
              <b>{older.title}</b>
            </Link>
          ) : (
            <span />
          )}
          {newer ? (
            <Link href={`/posts/${newer.slug}`} className={`${styles.newer} lift-card`}>
              <span className="label">较新一篇 →</span>
              <b>{newer.title}</b>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}

      <SubscribeCard />
    </div>
  );
}
