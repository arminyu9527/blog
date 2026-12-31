import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getPosts } from "@/lib/content";
import { site } from "@/site.config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");
  const posts = await getPosts();
  return [
    { url: site.url, lastModified: posts[0]?.date },
    { url: `${site.url}/about` },
    ...posts.map((p) => ({
      url: `${site.url}/posts/${p.slug}`,
      lastModified: p.updated ?? p.date,
    })),
  ];
}
