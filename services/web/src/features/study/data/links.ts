import { firstText, identifier, object, type RecordData, src, text } from "./values";

export type Collection =
  | "lesson"
  | "strategy"
  | "course"
  | "question"
  | "exam"
  | "essay"
  | "model"
  | "reference"
  | "track";

const prefixes: Record<Collection, string> = {
  lesson: "/aulas",
  strategy: "/treinos/estrategias",
  course: "/aulas",
  question: "/questoes",
  exam: "/provas",
  essay: "/redacoes",
  model: "/redacoes/modelos",
  reference: "/redacoes/repertorios",
  track: "/treinos",
};

export function route(type: Collection, row: RecordData) {
  const course = firstText(object(row.course).slug, row.courseSlug);
  const slug = firstText(row.urlSlug, row.slug);
  const id = identifier(row.id) || slug;
  const root = prefixes[type];

  if (type === "lesson" && course && slug) {
    return `${root}/${segment(course)}/${segment(slug)}`;
  }

  if (type === "lesson") {
    return id ? `${root}/leitura/${segment(slug || id)}` : undefined;
  }

  const institution = text(object(row.institution).slug);
  const year = identifier(row.year);

  if (type === "exam" && institution && year && id) {
    const query = new URLSearchParams({ caderno: id });

    return `${root}/${segment(institution)}/${segment(year)}?${query}`;
  }

  const prefersSlug = ["course", "track", "strategy", "model", "reference"].includes(
    type,
  );
  const key = prefersSlug ? slug || id : id;
  return key ? `${root}/${segment(key)}` : undefined;
}

export function segment(value: string) {
  return encodeURIComponent(value);
}

export function caption(row: RecordData) {
  const institution = object(row.institution ?? object(row.exam).institution);

  return [
    firstText(institution.shortName, institution.name, row.institutionName, row.board),
    identifier(row.year ?? object(row.exam).year),
    text(object(row.subject).name),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function cover(row: RecordData, fallback?: string) {
  const image = object(row.cover ?? row.image);

  return {
    url: src(image.url ?? image.href ?? row.coverUrl ?? row.imageUrl) ?? fallback,
    alt: firstText(image.alt, image.altText),
  };
}
