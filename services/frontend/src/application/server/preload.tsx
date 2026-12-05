import type { Snapshot } from "~/application/routing";
import { section } from "~/application/routing/section";

declare const ATLAS_PAGE_MODULES: Record<string, string[]>;

export function Preload({ page }: { page: Snapshot }) {
  const view =
    page.status < 400 &&
    (page.landing ? "identity" : section(new URL(page.url).pathname));
  const assets = typeof ATLAS_PAGE_MODULES === "undefined" ? {} : ATLAS_PAGE_MODULES;
  const modules = assets[view || "shell"] ?? ["/app.js"];

  return modules.map((url) => <link rel="modulepreload" key={url} href={url} />);
}
