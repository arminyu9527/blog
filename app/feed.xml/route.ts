import { cacheLife } from "next/cache";
import { getPosts } from "@/lib/content";
import { categories, site } from "@/site.config";

export async function GET() {
  return new Response(await buildFeed(), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}

async function buildFeed(): Promise<string> {
  "use cache";
  cacheLife("max");
  const posts = await getPosts();
  const names = new Map<string, string>(categories.map((c) => [c.slug, c.name]));
  const items = posts
    .map((p) => {
      const url = `${site.url}/posts/${p.slug}`;
      return [
        "    <item>",
        `      <title>${escapeXml(p.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${rfc822(p.date)}</pubDate>`,
        `      <category>${escapeXml(names.get(p.category) ?? p.category)}</category>`,
        `      <description>${escapeXml(p.summary)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)}</title>
    <link>${site.url}</link>
    <description>${escapeXml(site.description)}</description>
    <language>zh-CN</language>
    <atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml" />${
      posts.length > 0 ? `\n    <lastBuildDate>${rfc822(posts[0].date)}</lastBuildDate>` : ""
    }
${items}
  </channel>
</rss>
`;
}

function rfc822(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toUTCString();
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
