import type { Snapshot } from "~/application/routing";
import { section, sheetsFor } from "~/application/routing/section";
import { type Theme, themeColors } from "~/ui/appearance";
import { BrandHead, defaultSite } from "~/ui/brand";

declare const ATLAS_PAGE_MODULES: Record<string, string[]>;
declare const ATLAS_STYLE_SHEETS: Record<string, string>;

interface HeadProps {
  page: Snapshot;
  view: string | null | undefined;
  listing: boolean;
  theme?: Theme;
}

const summary =
  "Aulas, questões comentadas e provas dos vestibulares brasileiros para entender, " +
  "praticar e revisar.";
const fonts = ["/fonts/instrument/normal.woff2", "/fonts/schibsted/normal.woff2"];
const transitions =
  "@media (prefers-reduced-motion: no-preference) {" +
  " @view-transition { navigation: auto; types: atlas-navigation; } }";
const arrival = "(prefers-reduced-motion: no-preference)";
const scriptless =
  "@media (max-width: 1023px), (min-width: 1280px) {" +
  " html:not([data-menu='collapsed']) .side .side-sub-wrap" +
  " { grid-template-rows: 1fr; visibility: visible; }" +
  " html .side .side-sub-inner { opacity: 1; }" +
  " html .side .side-more { display: none; } }";
const mathPattern = /\$|\\[[(]|\[math\]/i;

export function Head({ page, view, listing, theme = "system" }: HeadProps) {
  const math = blockingMath(page) ? undefined : "print";

  return (
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{page.title}</title>
      <meta name="description" content={summary} />
      <Scheme theme={theme} />
      <style>{transitions}</style>
      <noscript>
        <style>{scriptless}</style>
      </noscript>
      <BrandHead site={page.site ?? defaultSite} />
      <Fonts />
      <link rel="stylesheet" href="/math/katex.min.css" media={math} data-math="" />
      <StyleSheets view={view} />
      <link rel="expect" href="#conteudo" blocking="render" media={arrival} />
      <Preload page={page} listing={listing} />
    </head>
  );
}

export function Scheme({ theme }: { theme: Theme }) {
  const scheme = theme === "system" ? "light dark" : theme;
  const color = (own: "light" | "dark") =>
    themeColors[theme === "system" ? own : theme];

  return (
    <>
      <meta name="color-scheme" content={scheme} />
      <meta
        name="theme-color"
        media="(prefers-color-scheme: light)"
        content={color("light")}
      />
      <meta
        name="theme-color"
        media="(prefers-color-scheme: dark)"
        content={color("dark")}
      />
    </>
  );
}

export function StyleSheets({ view }: { view: string | null | undefined }) {
  const files = typeof ATLAS_STYLE_SHEETS === "undefined" ? {} : ATLAS_STYLE_SHEETS;

  return sheetsFor(view).map((sheet) => (
    <link rel="stylesheet" href={files[sheet] ?? `/styles/${sheet}.css`} key={sheet} />
  ));
}

export function appScript() {
  return pageModules().shell?.[0] ?? "/app.js";
}

function Fonts() {
  return fonts.map((font) => (
    <link
      rel="preload"
      href={font}
      as="font"
      type="font/woff2"
      crossOrigin=""
      key={font}
    />
  ));
}

function Preload({ page, listing }: { page: Snapshot; listing: boolean }) {
  const view =
    page.status < 400 &&
    !listing &&
    (page.landing ? "identity" : section(new URL(page.url).pathname));
  const modules = pageModules()[view || "shell"] ?? ["/app.js"];

  return modules.map((url) => <link rel="modulepreload" key={url} href={url} />);
}

function pageModules() {
  return typeof ATLAS_PAGE_MODULES === "undefined" ? {} : ATLAS_PAGE_MODULES;
}

function blockingMath(page: Snapshot) {
  return (
    !page.landing &&
    page.status < 400 &&
    mathPattern.test(JSON.stringify(page.data ?? null))
  );
}
