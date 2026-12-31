import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { site } from "@/site.config";

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COLORS = {
  bg: "#f3f4ee",
  surface: "#ffffff",
  ink: "#15171a",
  muted: "#4b5058",
  dev: "#8ee3b5",
  tools: "#9cc9ff",
  notes: "#ffe36b",
  life: "#ffafa3",
};

export default async function Image() {
  const text = `${site.name}${site.intro}${site.url}`;
  const font = await loadFont(text);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 64,
          background: COLORS.bg,
          backgroundImage: "radial-gradient(rgba(21,23,26,0.12) 2px, transparent 2.2px)",
          backgroundSize: "36px 36px",
          fontFamily: font ? "Noto Sans SC" : undefined,
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 60px",
            border: `6px solid ${COLORS.ink}`,
            borderRadius: 40,
            background: COLORS.surface,
            boxShadow: `14px 14px 0 ${COLORS.ink}`,
            color: COLORS.ink,
          }}
        >
          <div style={{ display: "flex", gap: 16 }}>
            {[COLORS.dev, COLORS.tools, COLORS.notes, COLORS.life].map((color) => (
              <div
                key={color}
                style={{ width: 64, height: 26, borderRadius: 999, border: `4px solid ${COLORS.ink}`, background: color }}
              />
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ fontSize: 92, fontWeight: 700, lineHeight: 1.05 }}>{site.name}</div>
            <div style={{ fontSize: 34, lineHeight: 1.5, color: COLORS.muted }}>{site.intro}</div>
          </div>
          <div style={{ fontSize: 26, color: COLORS.muted }}>{site.url.replace(/^https?:\/\//, "")}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: font ? [{ name: "Noto Sans SC", data: font, weight: 700, style: "normal" }] : undefined,
    },
  );
}

/** 只下载图里用到的字（Google Fonts 子集），中文才不会显示成方块。下载失败就退回默认字体。 */
async function loadFont(text: string): Promise<ArrayBuffer | null> {
  "use cache";
  cacheLife("max");
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@700&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(cssUrl)).text();
    const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    const response = await fetch(src);
    return response.ok ? await response.arrayBuffer() : null;
  } catch {
    return null;
  }
}
