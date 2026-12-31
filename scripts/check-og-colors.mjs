import { readFileSync } from "node:fs";

const tokensCss = readFileSync("app/tokens.css", "utf8");
const ogSource = readFileSync("app/opengraph-image.tsx", "utf8");

function parseVars(block, label) {
  if (!block) {
    console.error(`check-og-colors: 无法在 app/tokens.css 中找到 ${label}`);
    process.exit(1);
  }
  const vars = {};
  for (const [, name, value] of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars[name] = value.trim().toLowerCase();
  }
  return vars;
}

const lightBlock = tokensCss.match(/:root,\s*\[data-theme="light"\]\s*\{([^}]*)\}/)?.[1];
const rootBlock = tokensCss.match(/(?<!,\s*)\n:root\s*\{([^}]*)\}/)?.[1];

const lightVars = parseVars(lightBlock, "浅色主题块");
const rootVars = parseVars(rootBlock, ":root 块");

const expected = {
  bg: lightVars["--bg"],
  surface: lightVars["--surface"],
  ink: lightVars["--ink"],
  muted: lightVars["--muted"],
  dev: rootVars["--c-dev"],
  tools: rootVars["--c-tools"],
  notes: rootVars["--c-notes"],
  life: rootVars["--c-life"],
};

const colorsMatch = ogSource.match(/const COLORS\s*=\s*\{([^}]*)\};/);
if (!colorsMatch) {
  console.error("check-og-colors: 无法在 app/opengraph-image.tsx 中找到 const COLORS = { ... };");
  process.exit(1);
}

const actual = {};
for (const [, key, value] of colorsMatch[1].matchAll(/([a-zA-Z0-9_]+)\s*:\s*"(#[0-9a-fA-F]{3,8})"/g)) {
  actual[key] = value.toLowerCase();
}

const errors = [];

for (const [key, expectedValue] of Object.entries(expected)) {
  if (!expectedValue) {
    errors.push(`app/tokens.css 缺少与 COLORS.${key} 对应的变量`);
  } else if (!(key in actual)) {
    errors.push(`app/opengraph-image.tsx 缺少 COLORS.${key}（应为 ${expectedValue}）`);
  } else if (actual[key] !== expectedValue) {
    errors.push(`COLORS.${key} 不一致：app/opengraph-image.tsx 为 ${actual[key]}，app/tokens.css 为 ${expectedValue}`);
  }
}

for (const key of Object.keys(actual)) {
  if (!(key in expected)) {
    errors.push(`app/opengraph-image.tsx 中存在未映射的 COLORS.${key}`);
  }
}

const outsideColors = ogSource.replace(colorsMatch[0], "");
const strayHex = outsideColors.match(/#[0-9a-fA-F]{3,8}\b/g);
if (strayHex) {
  errors.push(`app/opengraph-image.tsx 中 COLORS 之外存在硬编码色值：${[...new Set(strayHex)].join(", ")}`);
}

if (errors.length > 0) {
  console.error("check-og-colors: OG 图配色与 app/tokens.css 不一致：");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}
