# 编码规范

review 时对照这一页。能机械检查的规则已经交给 lint 和测试，见文末的对照表；这里列的是需要判断的规则。

## UI

- 分类色（`--c-*`、`--cat`）只用在和分类有关的元素上：卡片色条、分类大按钮、文章头部。
- 分类色块上的文字和边框用 `--on-color`，色块上的按钮底色用 `--on-color-surface`。
- 强调色 `--accent` 只用在链接和焦点框上。
- 悬停和按下效果只用 `.btn`、`.lift`、`.lift-card`；唯一的变体是分类大按钮悬停时的倾斜。
- 新组件先在 [docs/ui.md](docs/ui.md) 的范例对照里找最接近的一个，照着写。
- 截图基线有变化的 PR，在描述里说明每处变化的原因。

## 规则和执行方式

| 规则 | 由什么强制 |
|---|---|
| 颜色、间距、字号、圆角、阴影只用 `app/tokens.css` 的 token | stylelint（`pnpm lint:css`） |
| 正文的 em 只出现在 `app/prose.css` | stylelint 的 override |
| 不写内联 `style`（OG 图除外） | oxlint `react/forbid-dom-props` |
| OG 图配色与 `app/tokens.css` 浅色主题及分类色一致 | `scripts/check-og-colors.mjs`（`pnpm check:og`） |
| lint 警告也算失败 | `oxlint --deny-warnings` |
| 卡片悬停上浮 2px，小控件悬停上浮 1px | `tests/interaction.spec.ts` |
| 现有页面的外观不会意外变化 | `tests/visual.spec.ts`（只在 CI 里跑） |
| 提交前跑快速检查 | pre-commit：`pnpm check` |
| 合并前跑全部检查 | CI：`.github/workflows/ci.yml` |
