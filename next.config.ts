import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // 测试会用单独的构建目录，避免覆盖日常开发用的 .next
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // 开发服务器监听 0.0.0.0；允许从局域网 / WSL 宿主机的 IP 访问开发资源（热更新等）
  allowedDevOrigins: ["10.*.*.*", "172.*.*.*", "192.168.*.*"],
  // 缓存到期后在服务器上重新生成页面时，仍然需要读到 content/ 下的文件
  outputFileTracingIncludes: {
    "/**": ["./content/**/*"],
  },
};

export default nextConfig;
