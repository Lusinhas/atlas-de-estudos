export type Kind = "document" | "image" | "script" | "style" | "font" | "json";

const files: [Kind, RegExp][] = [
  ["script", /^\/(?:app\.js|(?:modules|assets)\/[\w.-]+\.js)$/],
  ["style", /^\/(?:app\.css|math\/katex\.min\.css|assets\/[\w.-]+\.css)$/],
  ["font", /^\/(?:fonts|assets|math\/fonts)\/(?:[\w-]+\/)*[\w.-]+\.woff2?$/],
  [
    "image",
    /^\/(?:atlas\.svg|favicon\.svg|art\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|svg))$/,
  ],
];

export function asset(url: URL) {
  if (!url.search) {
    return files.find(([, path]) => path.test(url.pathname))?.[0];
  }
}

export function art(url: URL) {
  return (
    url.origin === "https://cdn-icons-png.flaticon.com" &&
    !url.search &&
    /^\/512\/\d{1,6}\/\d{1,10}\.png$/.test(url.pathname)
  );
}
