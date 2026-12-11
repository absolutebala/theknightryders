import type { ReactNode } from "react";

/** Removes markdown-style markers (# headings, *bold*, bullets) and returns plain text. */
export function stripMarkdown(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .split("\n")
    .map((l) =>
      l
        .replace(/^\s*#{1,6}\s*/, "")
        .replace(/^\s*[*\-•]\s+/, "")
        .replace(/(\*\*|__)(.+?)\1/g, "$2")
        .replace(/\*(\S(?:.*?\S)?)\*/g, "$1")
        .replace(/[*#]/g, "")
    )
    .join("\n");
}

/** Turns *word*, **word** and __word__ into bold text, dropping the markers. */
export function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*|__)(.+?)\1|\*(\S(?:.*?\S)?)\*/g;
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(re)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(text.slice(last, idx).replace(/[*#]/g, ""));
    out.push(
      <strong key={key++} style={{ fontWeight: 800, color: "var(--navy)" }}>
        {m[2] ?? m[3]}
      </strong>
    );
    last = idx + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last).replace(/[*#]/g, ""));
  return out;
}
