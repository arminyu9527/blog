import type { Metadata } from "next";
import { MdxContent } from "@/components/MdxContent";
import { getAboutSource } from "@/lib/content";
import { site } from "@/site.config";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "关于",
  description: `关于 ${site.author}`,
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const source = await getAboutSource();
  return (
    <div className={styles.page}>
      <header className={styles.card}>
        <img
          className={styles.avatar}
          src={`https://github.com/${site.github}.png?size=240`}
          alt={`${site.author} 的头像`}
          width={104}
          height={104}
        />
        <div>
          <p className="label">关于</p>
          <h1 className={styles.name}>{site.author}</h1>
          <p className={styles.bio}>{site.bio}</p>
          <p className={styles.links}>
            <a className="btn" href={`https://github.com/${site.github}`} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a className="btn" href="/feed.xml">
              RSS
            </a>
          </p>
        </div>
      </header>
      <MdxContent source={source} />
    </div>
  );
}
