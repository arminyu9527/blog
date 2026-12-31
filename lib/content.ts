import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { parse as parseYaml } from "yaml";
import { categories, type CategorySlug } from "@/site.config";
import { estimateReadingMinutes } from "@/lib/reading-time";

/** 一篇文章的元信息（不含正文）。 */
export type PostMeta = {
  slug: string;
  title: string;
  summary: string;
  /** 发布日期，YYYY-MM-DD */
  date: string;
  /** 更新日期，YYYY-MM-DD；没有大幅修改过时为 null */
  updated: string | null;
  category: CategorySlug;
  draft: boolean;
  readingMinutes: number;
};

export type Post = {
  meta: PostMeta;
  body: string;
  /** 按发布日期排在它前面（更早）的那篇 */
  older: PostMeta | null;
  /** 按发布日期排在它后面（更新）的那篇 */
  newer: PostMeta | null;
};

/** 没有任何文章时给 generateStaticParams 用的占位 slug（Cache Components 不允许返回空数组）。 */
export const PLACEHOLDER_SLUG = "__no-posts__";

const FIELDS = ["title", "summary", "date", "category", "updated", "draft"];
const CATEGORY_SLUGS: readonly string[] = categories.map((c) => c.slug);
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

type ParsedPost = { meta: PostMeta; body: string };

/** 已发布的文章（本地开发时也包含草稿），按发布日期从新到旧。 */
export async function getPosts(): Promise<PostMeta[]> {
  "use cache";
  cacheLife("max");
  return visible(await readAllPosts()).map((p) => p.meta);
}

/** 读者能看到的一篇文章；不存在或是线上的草稿时返回 null。 */
export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("max");
  const list = visible(await readAllPosts());
  const index = list.findIndex((p) => p.meta.slug === slug);
  if (index === -1) return null;
  return {
    meta: list[index].meta,
    body: list[index].body,
    newer: list[index - 1]?.meta ?? null,
    older: list[index + 1]?.meta ?? null,
  };
}

/** 关于页的 MDX 源码。 */
export async function getAboutSource(): Promise<string> {
  "use cache";
  cacheLife("max");
  const file = path.join(contentDir(), "about.mdx");
  try {
    return await readFile(file, "utf8");
  } catch (error) {
    if (isMissing(error)) throw new Error(`缺少关于页内容文件：${display(file)}`);
    throw error;
  }
}

function contentDir(): string {
  // 内容目录已在 next.config.ts 的 outputFileTracingIncludes 里显式包含，这里不让打包器追踪整个项目
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.BLOG_CONTENT_DIR ?? "content");
}

function showDrafts(): boolean {
  return process.env.NODE_ENV !== "production";
}

function visible(posts: ParsedPost[]): ParsedPost[] {
  return posts
    .filter((p) => showDrafts() || !p.meta.draft)
    .sort((a, b) =>
      a.meta.date === b.meta.date
        ? a.meta.slug.localeCompare(b.meta.slug)
        : b.meta.date.localeCompare(a.meta.date),
    );
}

async function readAllPosts(): Promise<ParsedPost[]> {
  const dir = path.join(contentDir(), "posts");
  let names: string[];
  try {
    names = await readdir(dir);
  } catch (error) {
    if (isMissing(error)) return [];
    throw error;
  }

  const issues: string[] = [];
  const posts: ParsedPost[] = [];
  for (const name of names.filter((n) => n.endsWith(".mdx")).sort()) {
    const file = path.join(dir, name);
    const parsed = parsePost(display(file), name.slice(0, -".mdx".length), await readFile(file, "utf8"), issues);
    if (parsed) posts.push(parsed);
  }

  if (issues.length > 0) {
    throw new Error(
      `内容校验失败，共 ${issues.length} 处问题：\n${issues.map((i) => `  - ${i}`).join("\n")}`,
    );
  }
  return posts;
}

function parsePost(where: string, slug: string, raw: string, issues: string[]): ParsedPost | null {
  const before = issues.length;
  const report = (message: string) => issues.push(`${where}：${message}`);

  if (!SLUG_PATTERN.test(slug)) {
    report(`文件名 "${slug}" 不能用作文章地址，只能包含小写字母、数字和短横线`);
  }

  const match = FRONTMATTER.exec(raw);
  if (!match) {
    report("开头缺少用 --- 包起来的元信息（frontmatter）");
    return null;
  }

  let data: unknown;
  try {
    data = parseYaml(match[1]);
  } catch (error) {
    report(`元信息不是合法的 YAML（${String((error as Error).message).split("\n")[0]}）`);
    return null;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    report("元信息必须写成“字段: 值”的形式");
    return null;
  }
  const fm = data as Record<string, unknown>;

  for (const key of Object.keys(fm)) {
    if (!FIELDS.includes(key)) report(`未知字段 "${key}"（可用字段：${FIELDS.join("、")}）`);
  }

  const text = (key: "title" | "summary"): string => {
    const value = fm[key];
    if (value === undefined || value === null || value === "") {
      report(`缺少必填字段 "${key}"`);
      return "";
    }
    if (typeof value !== "string") {
      report(`字段 "${key}" 必须是文本`);
      return "";
    }
    return value.trim();
  };

  const day = (key: "date" | "updated", required: boolean): string | null => {
    const value = fm[key];
    if (value === undefined || value === null) {
      if (required) report(`缺少必填字段 "${key}"`);
      return null;
    }
    if (typeof value !== "string" || !isRealDate(value)) {
      report(`字段 "${key}" 必须是 YYYY-MM-DD 格式的真实日期，例如 "2026-12-30"`);
      return null;
    }
    return value;
  };

  const title = text("title");
  const summary = text("summary");
  const date = day("date", true);
  const updated = day("updated", false);

  const category = fm.category;
  if (category === undefined || category === null || category === "") {
    report('缺少必填字段 "category"');
  } else if (typeof category !== "string" || !CATEGORY_SLUGS.includes(category)) {
    report(`字段 "category" 的值 "${String(category)}" 不是有效分类（可选：${CATEGORY_SLUGS.join("、")}）`);
  }

  const draft = fm.draft ?? false;
  if (typeof draft !== "boolean") report('字段 "draft" 只能是 true 或 false');

  if (date && updated && updated < date) {
    report(`更新日期 "updated"（${updated}）不能早于发布日期 "date"（${date}）`);
  }

  if (issues.length > before || !date) return null;

  const body = raw.slice(match[0].length);
  return {
    meta: {
      slug,
      title,
      summary,
      date,
      updated,
      category: category as CategorySlug,
      draft: draft === true,
      readingMinutes: estimateReadingMinutes(body),
    },
    body,
  };
}

function isRealDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

function isMissing(error: unknown): boolean {
  return (error as NodeJS.ErrnoException)?.code === "ENOENT";
}

function display(file: string): string {
  return path.relative(process.cwd(), file) || file;
}
