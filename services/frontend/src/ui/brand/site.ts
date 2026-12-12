export interface SiteIcon {
  key: string;
  url: string;
  width: number;
  height: number;
}

export interface Site {
  name: string;
  shortName: string;
  icon: SiteIcon | null;
  version: string;
}

export const nameLimit = 60;
export const shortLimit = 20;

export const defaultSite: Site = {
  name: "Atlas de Estudos",
  shortName: "Atlas",
  icon: null,
  version: "",
};

export const defaultIcons = {
  favicon: "/favicon.svg",
  touch: "/brand/180.png",
  install: ["/brand/192.png", "/brand/512.png"],
} as const;

export const iconPath = /^\/api\/site\/icon\/[\w.-]+$/;

const versionText = /^[\w.:-]{1,64}$/;

export function parseSite(value: unknown): Site {
  const data = record(value);

  return {
    name: text(data.name, nameLimit) ?? defaultSite.name,
    shortName: text(data.shortName, shortLimit) ?? defaultSite.shortName,
    icon: icon(data.icon),
    version: version(data.version),
  };
}

export function iconHref(site: Site) {
  return site.icon?.url ?? defaultIcons.favicon;
}

export function touchHref(site: Site) {
  return site.icon?.url ?? defaultIcons.touch;
}

export function manifestHref(site: Site) {
  const path = "/manifest.webmanifest";

  return site.version ? `${path}?v=${encodeURIComponent(site.version)}` : path;
}

export function textLength(value: string) {
  return [...value].length;
}

function text(value: unknown, limit: number) {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  const length = textLength(trimmed);

  return length && length <= limit && !/\p{Cc}/u.test(trimmed) ? trimmed : undefined;
}

function icon(value: unknown): SiteIcon | null {
  const data = record(value);
  const { key, url, width, height } = data;

  if (typeof url !== "string" || !iconPath.test(url) || url.includes("..")) {
    return null;
  }

  if (!side(width) || !side(height) || typeof key !== "string" || !key) {
    return null;
  }

  return { key, url, width, height };
}

function side(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) > 0 && (value as number) <= 4096;
}

function version(value: unknown) {
  const raw = typeof value === "number" ? String(value) : value;

  return typeof raw === "string" && versionText.test(raw) ? raw : "";
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}
