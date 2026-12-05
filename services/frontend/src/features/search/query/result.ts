export interface Item {
  id: string;
  title?: string;
  statementPreview?: string;
  courseSlug?: string;
  course?: { slug: string };
  urlSlug?: string;
  slug?: string;
  readingMinutes?: number;
  code?: string;
  number?: number;
  exam?: { institution?: { shortName?: string }; year?: number };
}
export interface Result {
  title: string;
  meta: string;
  category: string;
  icon: string;
  href: string;
}

export function result(kind: string, item: Item): Result {
  const id = encodeURIComponent(item.id);
  if (kind === "questions") {
    const meta = [
      `Questão ${item.code ?? item.number ?? ""}`,
      item.exam?.institution?.shortName,
      item.exam?.year,
    ]
      .filter(Boolean)
      .join(" · ");
    return {
      category: "Questões",
      icon: "question",
      meta,
      href: `/questoes/${id}`,
      title: item.statementPreview || item.title || meta,
    };
  }
  if (kind === "essays") {
    return {
      category: "Redações",
      icon: "edit",
      meta: "Proposta de redação",
      href: `/redacoes/${id}`,
      title: item.title || "Proposta",
    };
  }
  const slug = encodeURIComponent(item.urlSlug ?? item.slug ?? item.id);
  const strategy = kind === "strategies";
  const base = strategy
    ? "/treinos/estrategias"
    : `/aulas/${encodeURIComponent(item.courseSlug ?? item.course?.slug ?? "")}`;
  const kindName = strategy ? "Estratégia" : "Aula";
  const meta = item.readingMinutes
    ? `${kindName} · ${item.readingMinutes} min de leitura`
    : kindName;

  return {
    category: strategy ? "Estratégias" : "Aulas",
    icon: "lesson",
    meta,
    href: `${base}/${slug}`,
    title: item.title || kindName,
  };
}
