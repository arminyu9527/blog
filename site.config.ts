/**
 * 站点信息集中放在这里，改名字、简介、链接只需要改这个文件。
 */
export const site = {
  name: "Armin 的博客",
  author: "Armin",
  description: "Armin 的个人博客：写代码，也写点别的。",
  intro:
    "写代码，也写点别的。这里放我在开发、工具和学习路上的记录，以及一些技术以外的想法。",
  bio: "写代码的人。喜欢把踩过的坑和想明白的事写下来，留给以后的自己，也留给碰巧路过的你。",
  github: "arminyu9527",
  url: resolveSiteUrl(),
} as const;

/**
 * 分类是固定的。每篇文章恰好属于其中一个；颜色在 app/globals.css 的 --c-<slug> 里。
 */
export const categories = [
  { slug: "dev", name: "开发", description: "写代码、框架、踩坑记录" },
  { slug: "tools", name: "工具", description: "效率工具、环境配置、工作流" },
  { slug: "notes", name: "笔记", description: "学习笔记、读书笔记" },
  { slug: "life", name: "随笔", description: "技术以外的想法和生活" },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

function resolveSiteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}
