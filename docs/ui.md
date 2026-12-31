# UI 写法

改动或新增页面、组件、样式之前读这一页。review 时用到的判断类规则在 [CODING_STANDARDS.md](../CODING_STANDARDS.md)。

## 风格：neo-brutalism

- 2.5px 的深色粗边框：`border: var(--bw) solid var(--line)`
- 不模糊的硬偏移阴影：`--shadow-*`
- 高饱和的分类色块：`background: var(--cat)`，由元素上的 `data-category` 决定
- 大圆角：`--radius`（18px）
- 点阵背景：`body` 上已经写好

## 值只从 token 来

颜色、间距、字号、圆角、阴影都用 [`app/tokens.css`](../app/tokens.css) 里的 token，`pnpm lint:css` 会拦下其他写法。

| 种类 | token | 说明 |
|---|---|---|
| 间距 | `--space-2` 到 `--space-72` | 名字就是像素值；负值写 `calc(-1 * var(--space-4))` |
| 字号 | `--text-12` 到 `--text-36`，以及 `--text-hero`、`--text-title`、`--text-heading` | 名字就是像素值；后三个是随视口缩放的大标题 |
| 圆角 | `--radius-xs`、`--radius-sm`、`--radius`、`--radius-lg`、`--radius-pill` | 6、12、18、24px 和胶囊形 |
| 阴影 | `--shadow-sm`、`--shadow-md`、`--shadow-lg`、`--shadow-xl` | 小控件平时 sm、悬停 md；卡片平时 md、悬停 lg；大面板 xl |

文章正文（`.prose`）的间距和字号可以用 em，只能写在 [`app/prose.css`](../app/prose.css) 里。

需要档位以外的值时，先问用户，确认后加进 `app/tokens.css` 再用。

## 照着哪个写

| 要做 | 照着写 |
|---|---|
| 可点的卡片 | `components/PostCard`：根元素加全局 class `lift-card` |
| 按钮 | 全局 `.btn`；深色按钮再加 `.btn-ink` |
| 筛选、切换 | 全局 `.chip`；选中状态用 `aria-pressed="true"` |
| 其他小控件的悬停和按下 | 加全局 class `lift`，参考 `components/ThemeToggle` |
| 分类色块 | `components/PostCard` 的 `.band`：底色 `var(--cat)`，文字和边框 `var(--on-color)` |
| 大面板 | 关于页的卡片：`--radius-lg`、`--shadow-xl` |
| 等宽小标签 | 全局 `.label` |
| 页面主体的宽度和左右边距 | 全局 `.wrap` |

## 改完之后

- `pnpm check` 检查 token 和内联 style，提交前会自动跑。
- CI 会把首页、文章页、关于页、404 页的截图和基线比对，亮暗两套主题、桌面和手机两种宽度。变化是预期内的，就在 GitHub Actions 里运行 "Update visual baselines"，选 PR 的分支，再在 PR 里看前后对比。
