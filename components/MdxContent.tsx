import type { ComponentProps } from "react";
import { cacheLife } from "next/cache";
import { compileMdx } from "@/lib/mdx";
import { CodeBlock } from "./CodeBlock";

const components = {
  pre: CodeBlock,
  table: (props: ComponentProps<"table">) => (
    <div className="table-wrap">
      <table {...props} />
    </div>
  ),
  // MDX 里的图片尺寸未知，直接用普通 <img>
  img: (props: ComponentProps<"img">) => <img loading="lazy" decoding="async" {...props} alt={props.alt ?? ""} />,
};

/** 渲染一段 MDX。结果在构建时缓存，页面因此可以完全静态化。 */
export async function MdxContent({ source }: { source: string }) {
  "use cache";
  cacheLife("max");
  const Content = await compileMdx(source);
  return (
    <div className="prose">
      <Content components={components} />
    </div>
  );
}
