import { expect, test } from "@playwright/test";

/**
 * 截图基线：4 个页面 × 亮暗两套主题 × 桌面和手机两种宽度，共 16 张。
 * 基线只在 CI（Linux）里生成和比对：本机的字体和渲染跟 CI 不一样，所以本机跳过。
 * 要更新基线，在 GitHub Actions 里手动运行 "Update visual baselines"，选 PR 的分支；
 * 新图片会提交到那个分支，在 PR 里看过对比再合并。
 */
const PAGES = [
  { name: "home", path: "/" },
  { name: "post", path: "/posts/alpha" },
  { name: "about", path: "/about" },
  { name: "not-found", path: "/no-such-page" },
];

const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 390, height: 844 },
];

const SCHEMES = ["light", "dark"] as const;

test.skip(!process.env.CI, "截图基线只在 CI 里比对");

for (const scheme of SCHEMES) {
  for (const viewport of VIEWPORTS) {
    test.describe(`${scheme} ${viewport.name}`, () => {
      test.use({ colorScheme: scheme, viewport: { width: viewport.width, height: viewport.height } });

      for (const { name, path } of PAGES) {
        test(name, { tag: "@visual" }, async ({ page }) => {
          await page.goto(path);
          await page.evaluate(() => document.fonts.ready);
          await expect(page).toHaveScreenshot(`${name}-${scheme}-${viewport.name}.png`, {
            fullPage: true,
            animations: "disabled",
            // 页脚的年份在构建时生成，跨年会变
            mask: [page.locator("footer p").first()],
          });
        });
      }
    });
  }
}
