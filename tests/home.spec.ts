import { expect, test } from "@playwright/test";
import { cardTitles, TITLES, untilInteractive } from "./helpers";

test.describe("首页", () => {
  test("按发布日期从新到旧列出已发布的文章，不含草稿", async ({ page }) => {
    await page.goto("/");
    await expect(cardTitles(page)).toHaveText([TITLES.beta, TITLES.gamma, TITLES.alpha]);
    await expect(page.getByText(TITLES.secret)).toHaveCount(0);
  });

  test("主视觉区显示篇数和最近发布日期", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("共 3 篇 · 最近发布于 2026-03-05")).toBeVisible();
  });

  test("只显示有已发布文章的分类", async ({ page }) => {
    await page.goto("/");
    const doors = page.getByRole("group", { name: "按分类浏览" }).getByRole("button");
    await expect(doors).toHaveCount(2);
    await expect(doors.nth(0)).toContainText("开发");
    await expect(doors.nth(0)).toContainText("2 篇");
    await expect(doors.nth(1)).toContainText("随笔");
    await expect(doors.nth(1)).toContainText("1 篇");

    const chips = page.getByRole("group", { name: "按分类筛选" }).getByRole("button");
    await expect(chips).toHaveText(["全部3", "开发2", "随笔1"]);
  });

  test("卡片显示分类、标题、摘要、发布日期和阅读时长，点击进入文章页", async ({ page }) => {
    await page.goto("/");
    const card = page.getByRole("link", { name: new RegExp(TITLES.alpha) });
    await expect(card).toContainText("开发");
    await expect(card).toContainText("用于测试代码高亮、复制按钮和阅读时长的文章。");
    await expect(card).toContainText("2026-01-10 · 2 分钟");
    await card.click();
    await expect(page).toHaveURL(/\/posts\/alpha$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITLES.alpha);
  });

  test("点分类大按钮会筛选列表并滚动到列表", async ({ page }) => {
    await page.goto("/");
    const door = page.getByRole("group", { name: "按分类浏览" }).getByRole("button", { name: /随笔/ });
    await untilInteractive(async () => {
      await door.click();
      await expect(cardTitles(page)).toHaveText([TITLES.beta], { timeout: 500 });
    });
    const chip = page.getByRole("group", { name: "按分类筛选" }).getByRole("button", { name: /随笔/ });
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#browse")).toBeInViewport();
  });

  test("筛选按钮可以切换分类，也能回到全部", async ({ page }) => {
    await page.goto("/");
    const chips = page.getByRole("group", { name: "按分类筛选" });
    await untilInteractive(async () => {
      await chips.getByRole("button", { name: /开发/ }).click();
      await expect(cardTitles(page)).toHaveText([TITLES.gamma, TITLES.alpha], { timeout: 500 });
    });
    await chips.getByRole("button", { name: /全部/ }).click();
    await expect(cardTitles(page)).toHaveText([TITLES.beta, TITLES.gamma, TITLES.alpha]);
  });

  test("搜索按标题和摘要过滤，没有结果时给出提示", async ({ page }) => {
    await page.goto("/");
    const search = page.getByRole("searchbox", { name: "搜索文章" });
    await untilInteractive(async () => {
      await search.fill("");
      await search.fill("独角兽");
      await expect(cardTitles(page)).toHaveText([TITLES.gamma], { timeout: 500 });
    });
    await search.fill("ALPHA");
    await expect(cardTitles(page)).toHaveText([TITLES.alpha]);
    await search.fill("不存在的关键词");
    await expect(cardTitles(page)).toHaveCount(0);
    await expect(page.getByText("没有匹配的文章")).toBeVisible();
  });

  test("搜索和分类筛选同时生效", async ({ page }) => {
    await page.goto("/");
    const chips = page.getByRole("group", { name: "按分类筛选" });
    await untilInteractive(async () => {
      await chips.getByRole("button", { name: /开发/ }).click();
      await expect(cardTitles(page)).toHaveCount(2, { timeout: 500 });
    });
    await page.getByRole("searchbox", { name: "搜索文章" }).fill("Beta");
    await expect(cardTitles(page)).toHaveCount(0);
  });

  test("按 / 键聚焦搜索框", async ({ page }) => {
    await page.goto("/");
    const search = page.getByRole("searchbox", { name: "搜索文章" });
    await untilInteractive(async () => {
      await page.locator("body").press("/");
      await expect(search).toBeFocused({ timeout: 500 });
    });
    await expect(search).toHaveValue("");
  });
});
