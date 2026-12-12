import { iconPath } from "~/ui/brand/site";

declare const ATLAS_READER_MODULES: string[];
declare const ATLAS_READER_STYLES: string[];

export const readerScope = "/caderno/sem-rede/";
export const readerPath = `${readerScope}leitor.html`;
export const legacyCache = "atlas-reader-independent-v1";
export const cacheName = "atlas-reader-public-v2";
export const libraryStore = "atlas-leituras-offline";
export const removedMark = "atlas-download-removed:";
const legacyAssets = ["/app.js", "/app.css"];
const mathFonts = [
  "AMS-Regular",
  "Caligraphic-Bold",
  "Caligraphic-Regular",
  "Fraktur-Bold",
  "Fraktur-Regular",
  "Main-Bold",
  "Main-BoldItalic",
  "Main-Italic",
  "Main-Regular",
  "Math-BoldItalic",
  "Math-Italic",
  "SansSerif-Bold",
  "SansSerif-Italic",
  "SansSerif-Regular",
  "Script-Regular",
  "Size1-Regular",
  "Size2-Regular",
  "Size3-Regular",
  "Size4-Regular",
  "Typewriter-Regular",
];
export const resources = [
  ...mathFonts.map((font) => `/math/fonts/KaTeX_${font}.woff2`),
  ...(typeof ATLAS_READER_MODULES === "undefined" ? ["/app.js"] : ATLAS_READER_MODULES),
  ...(typeof ATLAS_READER_STYLES === "undefined" ? [] : ATLAS_READER_STYLES),
  "/favicon.svg",
  "/math/katex.min.css",
  "/fonts/instrument/normal.woff2",
  "/fonts/schibsted/normal.woff2",
  "/fonts/jakarta/normal.woff2",
];

const iconLink = /<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"/g;

export function readerUrl(id: string) {
  return `${readerPath}?${new URLSearchParams({ aula: id })}`;
}

export function cacheable(url: URL, origin: string) {
  return (
    url.origin === origin &&
    (url.pathname === readerPath ||
      resources.includes(url.pathname) ||
      versionedAsset(url) ||
      brandIcon(url) ||
      url.pathname.startsWith("/math/fonts/"))
  );
}

export function brandIcon(url: URL) {
  return iconPath.test(url.pathname);
}

export function brandIcons(markup: string) {
  const links = [...markup.matchAll(iconLink)].map(([, href]) => href);

  return [...new Set(links.filter((href) => iconPath.test(href)))];
}

export function versionedAsset(url: URL) {
  return (
    /^\/modules\/(?:app-)?[a-z0-9]+\.js$/.test(url.pathname) ||
    /^\/styles\/[a-z]+-[a-z0-9]+\.css$/.test(url.pathname) ||
    legacyAssets.includes(url.pathname)
  );
}
