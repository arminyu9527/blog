import { expect, test } from "@playwright/test";
import { TITLES, untilInteractive } from "./helpers";

test.describe("文章页", () => {
  test("头部显示分类、标题、发布日期和阅读时长，摘要作为导语", async ({ page }) => {
    await page.goto("/posts/alpha");
    const head = page.locator("article header");
    await expect(head.getByRole("heading", { level: 1 })).toHaveText(TITLES.alpha);
    await expect(head).toContainText("开发");
    await expect(head).toContainText("发布于 2026年1月10日");
    // 正文 800 个汉字 = 2 分钟；代码块里的 600 个英文词不计入
    await expect(head).toContainText("阅读约 2 分钟");
    await expect(head).not.toContainText("更新于");
    await expect(page.getByText("用于测试代码高亮、复制按钮和阅读时长的文章。")).toBeVisible();
  });

  test("有更新日期时显示，很短的文章至少算 1 分钟", async ({ page }) => {
    await page.goto("/posts/beta");
    const head = page.locator("article header");
    await expect(head).toContainText("更新于 2026年4月1日");
    await expect(head).toContainText("阅读约 1 分钟");
  });

  test("较早一篇 / 较新一篇按发布日期找相邻文章，并跳过草稿", async ({ page }) => {
    await page.goto("/posts/gamma");
    const nav = page.getByRole("navigation", { name: "相邻文章" });
    const older = nav.getByRole("link", { name: /较早一篇/ });
    const newer = nav.getByRole("link", { name: /较新一篇/ });
    await expect(older).toContainText(TITLES.alpha);
    await expect(older).toHaveAttribute("href", "/posts/alpha");
    // 草稿 secret 的发布日期在 gamma 和 beta 之间，线上应被跳过
    await expect(newer).toContainText(TITLES.beta);
    await expect(newer).toHaveAttribute("href", "/posts/beta");
  });

  test("最新的一篇只有较早一篇，最早的一篇只有较新一篇", async ({ page }) => {
    await page.goto("/posts/beta");
    let nav = page.getByRole("navigation", { name: "相邻文章" });
    await expect(nav.getByRole("link", { name: /较早一篇/ })).toContainText(TITLES.gamma);
    await expect(nav.getByRole("link", { name: /较新一篇/ })).toHaveCount(0);

    await page.goto("/posts/alpha");
    nav = page.getByRole("navigation", { name: "相邻文章" });
    await expect(nav.getByRole("link", { name: /较新一篇/ })).toContainText(TITLES.gamma);
    await expect(nav.getByRole("link", { name: /较早一篇/ })).toHaveCount(0);
  });

  test("二级和三级标题带锚点链接", async ({ page }) => {
    await page.goto("/posts/alpha");
    for (const [level, name] of [
      [2, "安装步骤"],
      [3, "细节说明"],
    ] as const) {
      const heading = page.getByRole("heading", { level, name: new RegExp(name) });
      const id = await heading.getAttribute("id");
      expect(id).toBeTruthy();
      await expect(heading.getByRole("link")).toHaveAttribute("href", `#${id}`);
    }
  });

  test("代码块可以一键复制", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/posts/alpha");
    const button = page.getByRole("button", { name: "复制" }).first();
    await untilInteractive(async () => {
      await button.click();
      await expect(button).toHaveText("已复制", { timeout: 500 });
    });
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe('const greeting = "hello";\nconsole.log(greeting);');
  });

  test("线上访问草稿得到 404", async ({ page }) => {
    const response = await page.goto("/posts/secret");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "这一页不存在" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  });

  test("不存在的文章得到 404", async ({ page }) => {
    const response = await page.goto("/posts/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "这一页不存在" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  });
});
