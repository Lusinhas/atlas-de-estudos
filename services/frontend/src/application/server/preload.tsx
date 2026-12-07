import type { Snapshot } from "~/application/routing";
import { section, sheetsFor } from "~/application/routing/section";

declare const ATLAS_PAGE_MODULES: Record<string, string[]>;
declare const ATLAS_STYLE_SHEETS: Record<string, string>;

export function Preload({ page, listing }: { page: Snapshot; listing: boolean }) {
  const view =
    page.status < 400 &&
    !listing &&
    (page.landing ? "identity" : section(new URL(page.url).pathname));
  const assets = typeof ATLAS_PAGE_MODULES === "undefined" ? {} : ATLAS_PAGE_MODULES;
  const modules = assets[view || "shell"] ?? ["/app.js"];

  return modules.map((url) => <link rel="modulepreload" key={url} href={url} />);
}

export function appScript() {
  const assets = typeof ATLAS_PAGE_MODULES === "undefined" ? {} : ATLAS_PAGE_MODULES;

  return assets.shell?.[0] ?? "/app.js";
}

export function StyleSheets({ view }: { view: string | null | undefined }) {
  const files = typeof ATLAS_STYLE_SHEETS === "undefined" ? {} : ATLAS_STYLE_SHEETS;

  return sheetsFor(view).map((sheet) => (
    <link rel="stylesheet" href={files[sheet] ?? `/styles/${sheet}.css`} key={sheet} />
  ));
}
