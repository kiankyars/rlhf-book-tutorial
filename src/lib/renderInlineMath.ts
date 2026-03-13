import katex from "katex";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderInlineMath(text: string) {
  return text
    .split(/(\$[^$]+\$)/g)
    .filter(Boolean)
    .map((segment) => {
      if (segment.startsWith("$") && segment.endsWith("$")) {
        return katex.renderToString(segment.slice(1, -1), {
          displayMode: false,
          throwOnError: false
        });
      }

      return escapeHtml(segment);
    })
    .join("");
}
