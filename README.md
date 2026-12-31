# Armin 的博客

一个用 Next.js 16 搭的中文个人博客：文章是 MDX 文件，整站在构建时生成静态页面，部署在 Vercel。

## 常用命令

```bash
pnpm dev          # 本地预览，监听 0.0.0.0:3000（草稿也能看到）
pnpm build        # 生产构建；文章元信息有问题会直接失败并指出位置
pnpm lint         # oxlint，警告也算失败
pnpm typecheck    # TypeScript 检查
pnpm lint:css     # stylelint：颜色、间距、字号、圆角、阴影只能用 token
pnpm check        # lint + lint:css + typecheck，提交前会自动跑
pnpm test         # 端到端测试（见下文）
```

`pnpm install` 会把 git hook 指向 `.githooks/`，之后每次 `git commit` 前自动跑 `pnpm check`，没通过就不提交（确实要跳过时用 `git commit --no-verify`）。推送到 GitHub 后，CI（`.github/workflows/ci.yml`）会在每次推送 main 和每个 PR 上跑 `pnpm check` 和 `pnpm test`。

## 写一篇文章

在 `content/posts/` 下新建 `<slug>.mdx`，文件名就是文章地址 `/posts/<slug>`，只能用小写字母、数字和短横线。

```mdx
---
title: 文章标题
summary: 一两句话的摘要，显示在卡片上，也用作搜索引擎描述和 RSS 摘要。
date: "2026-12-30"
category: dev
# updated: "2027-01-15"   # 可选：大幅修改过时写上
# draft: true             # 可选：草稿只在 pnpm dev 里可见
---

正文……
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 标题 |
| `summary` | 是 | 手写的摘要 |
| `date` | 是 | 发布日期，`YYYY-MM-DD`；文章按它从新到旧排序 |
| `category` | 是 | `dev`（开发）、`tools`（工具）、`notes`（笔记）、`life`（随笔）之一 |
| `updated` | 否 | 更新日期，不能早于发布日期；不影响排序 |
| `draft` | 否 | `true` 表示草稿，线上的列表、文章页、RSS、sitemap 都不会出现 |

- 没有文章的分类会自动从首页隐藏。
- 代码块会自动高亮，二、三级标题自动带锚点链接。
- 图片放在 `public/images/`，用 `![说明](/images/xxx.png)` 引用。

关于页的内容在 `content/about.mdx`，写法和文章正文一样。

## 改站点信息和配色

- 站名、简介、作者、GitHub 账号、分类名称：`site.config.ts`
- 配色和其他设计 token：`app/tokens.css`（浅色、深色两套颜色，4 个分类色，以及间距、字号、圆角、阴影的档位）。写样式的规矩见 `docs/ui.md`。
- 站点地址在 Vercel 上会自动取项目的正式域名；需要指定时设置环境变量 `SITE_URL`。

## 测试

测试只有一个切口：用 `tests/fixtures/content` 里的测试内容跑一次生产构建并启动站点，再用 Playwright 从外面检查页面、RSS、sitemap 和浏览器里的交互；另外用 `tests/fixtures/invalid-content` 验证元信息出错时构建会失败。测试不依赖 `content/` 里的真实文章，删改文章不会影响测试。

第一次运行前安装浏览器：

```bash
pnpm test:install
# Linux 上如果缺系统依赖（报 libnspr4.so 之类找不到），再执行一次：
sudo pnpm exec playwright install-deps chromium
```

`tests/visual.spec.ts` 把首页、文章页、关于页和 404 页在亮暗两套主题、桌面和手机两种宽度下的截图，和 `tests/visual.spec.ts-snapshots/` 里的基线比对。基线只在 CI 里生成和比对，本机跳过。改了样式要更新基线时，在 GitHub Actions 里手动运行 "Update visual baselines"，选 PR 的分支；新截图会提交到那个分支，在 PR 里看过前后对比再合并。

## 部署

仓库推到 GitHub 后，在 Vercel 上 Import 这个仓库，不需要额外配置。之后每次推送都会自动重新部署。
