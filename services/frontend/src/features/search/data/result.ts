import { excerpt } from "~/ui/text";

export interface Area {
  slug: string;
  name: string;
}

export interface Item {
  id: string;
  title?: string;
  statementPreview?: string;
  theme?: string;
  courseSlug?: string;
  courseTitle?: string;
  course?: { slug: string; title?: string; category?: Area | null };
  subject?: { area?: string } | null;
  area?: Area | null;
  urlSlug?: string;
  slug?: string;
  readingMinutes?: number;
  institution?: { shortName?: string };
  year?: number;
  code?: string;
  number?: number;
  exam?: { institution?: { shortName?: string }; year?: number };
}

export interface Result {
  title: string;
  kind?: string;
  context: string[];
  category: string;
  icon: string;
  href: string;
  area?: Area;
}

export function result(kind: string, item: Item): Result {
  const id = encodeURIComponent(item.id);

  if (kind === "questions") {
    return question(item, id);
  }

  if (kind === "essays") {
    const source = [item.institution?.shortName, item.year].filter(Boolean).join(" ");

    return {
      category: "Redações",
      kind: "Proposta de redação",
      icon: "essay",
      context: [source, item.theme ?? ""].filter(Boolean),
      href: `/redacoes/${id}`,
      title: item.title || "Proposta",
    };
  }

  return reading(kind, item);
}

function question(item: Item, id: string): Result {
  const number = `Questão ${item.code ?? item.number ?? ""}`.trim();
  const exam = [item.exam?.institution?.shortName, item.exam?.year].filter(Boolean);
  const source = exam.join(" ");

  const subject = item.subject?.area;
  const area = item.area ?? (subject ? { slug: subject, name: subject } : undefined);

  return {
    category: "Questões",
    kind: "Questão",
    icon: "question",
    context: [source, number].filter(Boolean),
    href: `/questoes/${id}`,
    area: area ?? undefined,
    title: excerpt(item.statementPreview || item.title || number, {
      limit: 230,
      keepCitation: true,
    }),
  };
}

function reading(kind: string, item: Item): Result {
  const slug = encodeURIComponent(item.urlSlug ?? item.slug ?? item.id);
  const strategy = kind === "strategies";
  const course = item.courseSlug ?? item.course?.slug ?? "";
  const base = strategy
    ? "/treinos/estrategias"
    : `/aulas/${encodeURIComponent(course)}`;
  const name = strategy ? "Estratégia de prova" : "Aula";
  const minutes = item.readingMinutes ? `${item.readingMinutes} min de leitura` : "";
  const owner = strategy ? "" : (item.courseTitle ?? item.course?.title ?? "");
  const area = item.area ?? item.course?.category;

  return {
    category: strategy ? "Estratégias de prova" : "Aulas",
    kind: name,
    icon: strategy ? "track" : "lesson",
    context: [owner, minutes].filter(Boolean),
    href: `${base}/${slug}`,
    title: item.title || name,
    area: area?.slug ? { slug: area.slug, name: area.name || area.slug } : undefined,
  };
}
