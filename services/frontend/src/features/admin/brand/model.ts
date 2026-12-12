import type { Api } from "~/application/routing";
import { read, request } from "~/features/editor/session/request";
import {
  defaultSite,
  nameLimit,
  parseSite,
  type Site,
  type SiteIcon,
  shortLimit,
  textLength,
} from "~/ui/brand";
import { blobBase64, type SquareImage } from "~/ui/media";

export interface Draft {
  name: string;
  shortName: string;
  icon: SiteIcon | SquareImage | null;
}

export type Field = "name" | "shortName";
export type Problems = Partial<Record<Field, string>>;

export interface Patch {
  name?: string;
  shortName?: string;
  icon?: SquareImage | null;
}

export const defaultDraft = draftOf(defaultSite);

export async function identityOf(api: Api) {
  return parseSite(await read(api, "/api/admin/site"));
}

export async function fetchIdentity(token: string) {
  return parseSite(await request("site", "GET", token));
}

export async function saveIdentity(token: string, patch: Patch) {
  const { icon, ...names } = patch;
  const upload = icon && { upload: await blobBase64(icon.blob) };
  const body = icon === undefined ? names : { ...names, icon: upload };

  return parseSite(await request("site", "PATCH", token, body));
}

export function draftOf(site: Site): Draft {
  return { name: site.name, shortName: site.shortName, icon: site.icon };
}

export function problemsOf(draft: Draft): Problems {
  const problems: Problems = {};

  if (!fits(draft.name, nameLimit)) {
    problems.name = `Escreva o nome completo com 1 a ${nameLimit} caracteres.`;
  }

  if (!fits(draft.shortName, shortLimit)) {
    problems.shortName = `Escreva o nome curto com 1 a ${shortLimit} caracteres.`;
  }

  return problems;
}

export function patchOf(saved: Site, draft: Draft): Patch {
  const patch: Patch = {};
  const name = draft.name.trim();
  const shortName = draft.shortName.trim();

  if (name !== saved.name) {
    patch.name = name;
  }

  if (shortName !== saved.shortName) {
    patch.shortName = shortName;
  }

  if (draft.icon ? "blob" in draft.icon : saved.icon) {
    patch.icon = draft.icon as SquareImage | null;
  }

  return patch;
}

export function standard(draft: Draft) {
  return (
    draft.name.trim() === defaultSite.name &&
    draft.shortName.trim() === defaultSite.shortName &&
    !draft.icon
  );
}

function fits(value: string, limit: number) {
  const length = textLength(value.trim());

  return length > 0 && length <= limit;
}
