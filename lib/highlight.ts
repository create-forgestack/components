import "server-only";
import { codeToHtml } from "shiki";

export function highlight(code: string, lang: "tsx" | "bash" | "json" = "tsx") {
  return codeToHtml(code.replace(/\n$/, ""), { lang, theme: "vesper" });
}
