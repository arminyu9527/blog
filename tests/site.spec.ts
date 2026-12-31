import { expect, test } from "@playwright/test";
import { BASE_URL } from "./env";
import { TITLES, untilInteractive } from "./helpers";

test.describe("其他页面", () => {
  test("关于页渲染 content/about.mdx 和作者卡片", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByText("fixture-about-marker")).toBeVisible();
    await expect(page.getByRole("img", { name: /的头像$/ })).toBeVisible();
  });

  test("不存在的地址返回 404 状态和 404 页面", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "这一页不存在" })).toBeVisible();
    await expect(page.getByRole("link", { name: "回到首页" })).toHaveAttribute("href", "/");
  });
});

test.describe("RSS、sitemap 和 robots", () => {
  test("RSS 按发布日期列出已发布的文章，链接是完整地址", async ({ request }) => {
    const response = await request.get("/feed.xml");
    expect(response.headers()["content-type"]).toContain("application/rss+xml");
    const xml = await response.text();
    const titles = [...xml.matchAll(/<item>\s*<title>(.*?)<\/title>/g)].map((m) => m[1]);
    expect(titles).toEqual([TITLES.beta, TITLES.gamma, TITLES.alpha]);
    expect(xml).toContain(`<link>${BASE_URL}/posts/beta</link>`);
    expect(xml).not.toContain("secret");
  });

  test("sitemap 包含首页、关于页和已发布文章，文章用更新日期作为最后修改时间", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(locs.sort()).toEqual(
      [BASE_URL, `${BASE_URL}/about`, `${BASE_URL}/posts/alpha`, `${BASE_URL}/posts/beta`, `${BASE_URL}/posts/gamma`].sort(),
    );
    expect(xml).toMatch(new RegExp(`<loc>${BASE_URL}/posts/beta</loc>\\s*<lastmod>2026-04-01`));
  });

  test("robots.txt 允许抓取并指向 sitemap", async ({ request }) => {
    const text = await (await request.get("/robots.txt")).text();
    expect(text).toContain("Allow: /");
    expect(text).toContain(`Sitemap: ${BASE_URL}/sitemap.xml`);
  });

  test("页面带有全站统一的 OG 分享图", async ({ page, request }) => {
    await page.goto("/posts/alpha");
    const image = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    expect(image).toBeTruthy();
    const response = await request.get(image!);
    expect(response.ok()).toBe(true);
    expect(response.headers()["content-type"]).toBe("image/png");
  });
});

test.describe("主题", () => {
  test.describe("系统是深色时", () => {
    test.use({ colorScheme: "dark" });

    test("默认跟随系统显示深色", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    });

    test("手动切换后记住选择，刷新和换页都保持", async ({ page }) => {
      await page.goto("/");
      const html = page.locator("html");
      await untilInteractive(async () => {
        await page.getByRole("button", { name: "切换深浅色主题" }).click();
        await expect(html).toHaveAttribute("data-theme", "light", { timeout: 500 });
      });
      await page.reload();
      await expect(html).toHaveAttribute("data-theme", "light");
      await page.goto("/about");
      await expect(html).toHaveAttribute("data-theme", "light");
    });
  });

  test.describe("系统是浅色时", () => {
    test.use({ colorScheme: "light" });

    test("默认跟随系统显示浅色", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    });
  });
});
