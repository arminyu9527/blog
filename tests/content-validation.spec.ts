import { spawnSync } from "node:child_process";
import { expect, test } from "@playwright/test";

test("元信息有问题时构建失败，并逐条指出是哪篇文章的哪个字段", async () => {
  test.setTimeout(300_000);
  const result = spawnSync("pnpm", ["exec", "next", "build"], {
    cwd: process.cwd(),
    encoding: "utf8",
    env: {
      ...process.env,
      BLOG_CONTENT_DIR: "tests/fixtures/invalid-content",
      NEXT_DIST_DIR: ".next-invalid",
    },
  });
  const output = `${result.stdout}\n${result.stderr}`;

  expect(result.status, output).not.toBe(0);
  for (const expected of [
    "共 6 处问题",
    'missing-summary.mdx：缺少必填字段 "summary"',
    'bad-category.mdx：字段 "category" 的值 "food" 不是有效分类',
    'typo-field.mdx：未知字段 "updatd"',
    'bad-date.mdx：字段 "date" 必须是 YYYY-MM-DD 格式的真实日期',
    'Bad_Slug.mdx：文件名 "Bad_Slug" 不能用作文章地址',
    "no-frontmatter.mdx：开头缺少用 --- 包起来的元信息",
  ]) {
    expect(output).toContain(expected);
  }
  expect(output).not.toContain("valid-post.mdx：");
});
