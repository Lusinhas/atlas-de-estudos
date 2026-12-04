import { relative, sep } from "node:path";

export function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function href(directory: string, path: string) {
  return relative(directory, path).split(sep).map(encodeURIComponent).join("/");
}

export function html(title: string, body: string) {
  const style = [
    "body{margin:1.5rem auto;padding:0 1rem;max-width:76rem;color:#192f4c;",
    "font:1rem/1.55 system-ui,sans-serif;background:#f5f8fc}a{color:#204b93}",
    "section{border:1px solid #b0c3d9;border-radius:.5rem;background:white;",
    "padding:1rem;margin-block:1rem}h1,h2{line-height:1.2}svg{max-width:100%;",
    "height:auto;display:block}rect{vector-effect:non-scaling-stroke}",
    ".sheet{max-width:42rem}.crops{display:flex;flex-wrap:wrap;gap:.5rem}",
    ".crops img{max-width:13rem;max-height:9rem;object-fit:contain}",
    ".crops figure{margin:0}.crops figcaption{font-size:.85rem}",
    "a:focus-visible{outline:3px solid #214a98;outline-offset:2px}",
  ].join("");

  return `<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>${style}</style><main><h1>${escapeHtml(title)}</h1>${body}</main></html>`;
}
