import { evaluate, type EvaluateOptions } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import rehypeAutolinkHeadings, { type Options as AutolinkOptions } from "rehype-autolink-headings";
import rehypePrettyCode, { type Options as PrettyCodeOptions } from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

const prettyCode: PrettyCodeOptions = {
  theme: { light: "github-light", dark: "github-dark" },
  keepBackground: false,
  defaultLang: { block: "plaintext" },
};

const autolink: AutolinkOptions = {
  behavior: "append",
  test: ["h2", "h3"],
  properties: { className: ["anchor"], ariaLabel: "本节链接" },
  content: { type: "text", value: "#" },
};

/** 把 MDX 源码编译成 React 组件。只在服务端、构建时运行。 */
export async function compileMdx(source: string) {
  const { default: Content } = await evaluate(source, {
    ...(runtime as unknown as Pick<EvaluateOptions, "Fragment" | "jsx" | "jsxs">),
    remarkPlugins: [remarkGfm],
    rehypePlugins: [[rehypePrettyCode, prettyCode], rehypeSlug, [rehypeAutolinkHeadings, autolink]],
  });
  return Content;
}
