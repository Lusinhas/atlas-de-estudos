import type { Row } from "~/features/editor/session/state";
import { excerpt } from "~/ui/text/excerpt";

export interface Display {
  title: string;
  detail?: string;
  image?: string;
}

const named = new Set(["categorias", "disciplinas", "etapas"]);

export function recordDisplay(section: string, item: Row): Display {
  const title = text(item.title || item.name || item.key || item.id);

  if (named.has(section)) {
    return { title, detail: text(item.slug) || undefined };
  }

  switch (section) {
    case "questoes":
      return question(item);
    case "redacoes":
      return { title, detail: text(item.theme) || undefined };
    case "aulas":
      return { title, detail: text(item.subtitle) || undefined };
    case "provas":
      return { title, detail: text(item.booklet) || undefined };
    case "arquivos":
      return asset(item, title);
    default:
      return { title };
  }
}

export function recordHeading(section: string, item: Row) {
  if (section !== "questoes") {
    return recordDisplay(section, item).title;
  }

  return item.number == null ? "Questão" : `Questão ${text(item.number)}`;
}

export function institution(item: Row) {
  const board = item.institution as Row | undefined;
  const name = text(board?.shortName || board?.name);

  return name || text(item.institutionSlug).toLocaleUpperCase("pt-BR");
}

export function text(value: unknown) {
  return typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";
}

function question(item: Row): Display {
  const statement = text(item.statementPreview || item.statementText);
  const heading = recordHeading("questoes", item);
  const summary = excerpt(statement, { limit: 180, keepCitation: true });

  return summary ? { title: summary, detail: heading } : { title: heading };
}

function asset(item: Row, title: string): Display {
  const mime = text(item.mime || item.contentType);
  const url = text(item.url);
  const preview = mime.startsWith("image/") && url.startsWith("/api/assets/");

  return {
    title: text(item.alt || item.name || item.caption) || title,
    detail: text(item.key) || undefined,
    image: preview ? url : undefined,
  };
}
