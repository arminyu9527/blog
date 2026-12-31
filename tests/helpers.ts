import { expect, type Page } from "@playwright/test";

export const TITLES = {
  alpha: "Alpha：代码块与标题锚点",
  beta: "Beta：一篇很短的随笔",
  gamma: "Gamma：搜索专用",
  secret: "Secret：还没写完的草稿",
};

/** 首页文章列表里卡片标题，按显示顺序 */
export function cardTitles(page: Page) {
  return page.locator("#browse li h3");
}

/**
 * 页面刚加载完时 React 可能还没接管交互。重复执行“操作 + 检查”，直到结果符合预期。
 */
export async function untilInteractive(step: () => Promise<void>) {
  await expect(step).toPass({ timeout: 10_000 });
}
