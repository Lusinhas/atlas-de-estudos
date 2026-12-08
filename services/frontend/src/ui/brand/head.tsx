import { iconHref, manifestHref, type Site, touchHref } from "./site";

type Tag = [selector: string, attribute: string, value: (site: Site) => string];

const tags: Tag[] = [
  ['meta[name="application-name"]', "content", (site) => site.name],
  ['meta[name="apple-mobile-web-app-title"]', "content", (site) => site.shortName],
  ['meta[property="og:site_name"]', "content", (site) => site.name],
  ['link[rel="icon"]', "href", iconHref],
  ['link[rel="apple-touch-icon"]', "href", touchHref],
  ['link[rel="manifest"]', "href", manifestHref],
];

export function BrandHead({ site }: { site: Site }) {
  return (
    <>
      <meta name="application-name" content={site.name} />
      <meta name="apple-mobile-web-app-title" content={site.shortName} />
      <meta property="og:site_name" content={site.name} />
      <link rel="icon" href={iconHref(site)} />
      <link rel="apple-touch-icon" href={touchHref(site)} />
      <link rel="manifest" href={manifestHref(site)} />
    </>
  );
}

export function paintHead(site: Site, head = document.head) {
  for (const [selector, attribute, value] of tags) {
    head.querySelector(selector)?.setAttribute(attribute, value(site));
  }
}
