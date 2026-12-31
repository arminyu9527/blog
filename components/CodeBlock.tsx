"use client";

import { useRef, useState, type ComponentProps } from "react";

type CopyState = "idle" | "copied" | "failed";
const LABELS: Record<CopyState, string> = { idle: "复制", copied: "已复制", failed: "复制失败" };

/** 代码块外层：在 rehype-pretty-code 生成的 <pre> 上加一个复制按钮。 */
export function CodeBlock(props: ComponentProps<"pre">) {
  const preRef = useRef<HTMLPreElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [state, setState] = useState<CopyState>("idle");

  async function copy() {
    const pre = preRef.current;
    if (!pre) return;
    const lines = pre.querySelectorAll("[data-line]");
    const text = lines.length > 0 ? Array.from(lines, (line) => line.textContent ?? "").join("\n") : (pre.textContent ?? "");
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1600);
  }

  return (
    <div className="code-block">
      <button type="button" className="copy-btn" onClick={copy} aria-live="polite">
        {LABELS[state]}
      </button>
      <pre ref={preRef} {...props} />
    </div>
  );
}
