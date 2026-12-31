import { expect, test } from "@playwright/test";

/**
 * 悬停效果来自全局的 .btn、.lift、.lift-card（见 docs/ui.md）。截图测试拍不到悬停，所以在这里检查。
 */
test.describe("悬停交互", () => {
  test("文章卡片悬停时上浮 2px，阴影从 4px 变成 6px", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("#browse li a").first();
    await expect(card).toHaveCSS("box-shadow", /4px 4px 0px/);
    await card.hover();
    await expect(card).toHaveCSS("transform", "matrix(1, 0, 0, 1, -2, -2)");
    await expect(card).toHaveCSS("box-shadow", /6px 6px 0px/);
  });

  test("分类大按钮悬停时上浮 2px，并且倾斜", async ({ page }) => {
    await page.goto("/");
    const door = page.getByRole("group", { name: "按分类浏览" }).getByRole("button").first();
    await door.hover();
    await expect(door).toHaveCSS("transform", /^matrix\(0\.99\d*, -0\.01\d*, 0\.01\d*, 0\.99\d*, -2, -2\)$/);
    await expect(door).toHaveCSS("box-shadow", /6px 6px 0px/);
  });

  test("按钮悬停时上浮 1px，阴影从 2px 变成 4px", async ({ page }) => {
    await page.goto("/");
    const button = page.getByRole("link", { name: "订阅 RSS" }).first();
    await expect(button).toHaveCSS("box-shadow", /2px 2px 0px/);
    await button.hover();
    await expect(button).toHaveCSS("transform", "matrix(1, 0, 0, 1, -1, -1)");
    await expect(button).toHaveCSS("box-shadow", /4px 4px 0px/);
  });

  test("主题切换按钮和按钮用同一套悬停效果", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "切换深浅色主题" });
    await expect(toggle).toHaveCSS("box-shadow", /2px 2px 0px/);
    await toggle.hover();
    await expect(toggle).toHaveCSS("transform", "matrix(1, 0, 0, 1, -1, -1)");
    await expect(toggle).toHaveCSS("box-shadow", /4px 4px 0px/);
  });
});
