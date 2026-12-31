import { defineConfig, devices } from "@playwright/test";
import { BASE_URL, FIXTURE_CONTENT_DIR, PORT } from "./tests/env";

/**
 * 测试切口只有一个：用测试内容跑一次生产构建，启动站点，再从外面检查页面、HTTP 响应和浏览器里的交互。
 */
export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: BASE_URL,
    timeout: 300_000,
    reuseExistingServer: false,
    env: {
      BLOG_CONTENT_DIR: FIXTURE_CONTENT_DIR,
      NEXT_DIST_DIR: ".next-test",
      SITE_URL: BASE_URL,
    },
  },
});
