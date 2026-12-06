import { excerpt } from "~/ui/text";

export interface Item {
  id: string;
  title?: string;
  statementPreview?: string;
  theme?: string;
  courseSlug?: string;
  course?: { slug: string };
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
  meta: string;
  caption?: string;
  category: string;
  icon: string;
  href: string;
}

export function result(kind: string, item: Item): Result {
  const id = encodeURIComponent(item.id);

  if (kind === "questions") {
    const question = `Questão ${item.code ?? item.number ?? ""}`.trim();
    const exam = [item.exam?.institution?.shortName, item.exam?.year].filter(Boolean);
    const meta = [question, ...exam].join(" · ");

    return {
      category: "Questões",
      icon: "question",
      caption: [...exam, question].join(" · "),
      meta,
      href: `/questoes/${id}`,
      title: excerpt(item.statementPreview || item.title || meta, {
        limit: 230,
        keepCitation: true,
      }),
    };
  }

  if (kind === "essays") {
    return {
      category: "Redações",
      icon: "edit",
      meta: ["Proposta de redação", item.institution?.shortName, item.year]
        .filter(Boolean)
        .join(" · "),
      caption: item.theme,
      href: `/redacoes/${id}`,
      title: item.title || "Proposta",
    };
  }

  const slug = encodeURIComponent(item.urlSlug ?? item.slug ?? item.id);
  const strategy = kind === "strategies";
  const base = strategy
    ? "/treinos/estrategias"
    : `/aulas/${encodeURIComponent(item.courseSlug ?? item.course?.slug ?? "")}`;
  const kindName = strategy ? "Estratégia de prova" : "Aula";
  const meta = item.readingMinutes
    ? `${kindName} · ${item.readingMinutes} min de leitura`
    : kindName;

  return {
    category: strategy ? "Estratégias de prova" : "Aulas",
    icon: "lesson",
    meta,
    caption: item.readingMinutes ? `${item.readingMinutes} min de leitura` : kindName,
    href: `${base}/${slug}`,
    title: item.title || kindName,
  };
}
