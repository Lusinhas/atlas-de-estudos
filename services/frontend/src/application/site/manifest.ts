import { themeColors } from "~/ui/appearance";
import { defaultIcons, type Site } from "~/ui/brand";

interface ManifestIcon {
  src: string;
  sizes: string;
  type?: string;
}

export function manifestResponse(site: Site, method: string, version?: string | null) {
  const body = method === "HEAD" ? null : JSON.stringify(manifestOf(site));
  const stale = !!version && version !== site.version;
  const headers = {
    "content-type": "application/manifest+json; charset=utf-8",
    "cache-control": stale ? "no-store" : "public, max-age=300",
    "x-content-type-options": "nosniff",
  };

  return new Response(body, { headers });
}

export function manifestOf(site: Site) {
  return {
    name: site.name,
    short_name: site.shortName,
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: themeColors.light,
    theme_color: themeColors.light,
    icons: iconsOf(site),
  };
}

function iconsOf({ icon }: Site): ManifestIcon[] {
  if (icon) {
    return [{ src: icon.url, sizes: `${icon.width}x${icon.height}` }];
  }

  const [small, large] = defaultIcons.install;

  return [
    { src: small, sizes: "192x192", type: "image/png" },
    { src: large, sizes: "512x512", type: "image/png" },
    { src: defaultIcons.favicon, sizes: "any", type: "image/svg+xml" },
  ];
}
