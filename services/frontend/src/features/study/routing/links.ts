import type { Lesson } from "~/features/reading/publication";

export function lessonLink(lesson: Lesson, course?: string) {
  const slug = course ?? lesson.course?.slug ?? lesson.courseSlug;
  const prefix =
    slug === "estrategias-de-prova" ? "/treinos/estrategias" : courseLink(slug ?? "");

  return `${prefix}/${encodeURIComponent(lesson.urlSlug || lesson.slug)}`;
}

export function courseLink(slug: string) {
  return `/aulas/${encodeURIComponent(slug)}`;
}

export function libraryFilters(url: URL) {
  const params = new URLSearchParams(url.search);
  const legacyKind = params.get("tipos");

  if (legacyKind !== null && !params.has("formato")) {
    params.set("formato", legacyKind);
  }
  params.delete("tipos");

  return params;
}

export function updated(url: URL, key: string, value?: string | null) {
  const params = libraryFilters(url);
  params.delete("pagina");

  if (value) {
    params.set(key, value);
  } else {
    params.delete(key);
  }

  return url.pathname + (params.size ? `?${params}` : "");
}
