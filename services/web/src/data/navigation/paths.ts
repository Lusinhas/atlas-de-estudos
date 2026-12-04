import type { ExamSummaryDto } from "@atlas/core";

export function route(...parts: string[]) {
  return `/${parts.map(encodeURIComponent).join("/")}`;
}

export function examPath(item: Pick<ExamSummaryDto, "institution" | "year" | "id">) {
  return (
    route("provas", item.institution.slug, String(item.year)) +
    "?" +
    new URLSearchParams({ caderno: item.id })
  );
}

export function attachment(href?: string | null) {
  if (!href) {
    return undefined;
  }

  try {
    const url = new URL(href);

    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}
