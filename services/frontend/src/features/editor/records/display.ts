import {
  publication,
  type Row,
  type Tag,
  transcription,
} from "~/features/editor/session/state";
import { kinds } from "~/features/study/course";
import { excerpt } from "~/ui/text/excerpt";
import { structureDisplay } from "./structure";

export interface Display {
  title: string;
  meta: string[];
  summary?: string;
  tags?: Tag[];
  image?: string;
}

const questionKinds: Record<string, string> = {
  objetiva: "Objetiva",
  discursiva: "Discursiva",
  somatorio: "Somatório",
};

export function recordDisplay(section: string, item: Row): Display {
  const title = text(item.title || item.name || item.key || item.id);
  const source = [institution(item), text(item.year ?? item.examYear)];

  switch (section) {
    case "aulas":
      return {
        title,
        meta: [text(item.courseTitle), text(item.moduleTitle), kinds[text(item.kind)]],
        tags: [publication(item)],
      };
    case "questoes":
      return question(item, source);
    case "redacoes":
      return {
        title,
        meta: [...source, text(item.theme)],
        tags: [transcription(item)],
      };
    case "provas":
      return {
        title,
        meta: [[...source, text(item.phase)].filter(Boolean).join(" · ")],
        tags: count(item.questionCount),
      };
    case "instituicoes":
      return {
        title,
        meta: [text(item.shortName), text(item.slug)],
      };
    case "categorias":
    case "disciplinas":
    case "etapas":
      return structureDisplay(section, item, title);
    default:
      return asset(item, title);
  }
}

function question(item: Row, source: string[]): Display {
  const number = item.number == null ? "Questão" : `Questão ${text(item.number)}`;
  const statement = text(item.statementPreview || item.statementText);
  const solution = item.hasSolution === true || item.hasSolution === 1;

  return {
    title: [...source, number].filter(Boolean).join(" · "),
    meta: [questionKinds[text(item.kind)], solution ? "Com resolução" : ""],
    summary: excerpt(statement, { limit: 230, keepCitation: true }),
    tags: [transcription(item)],
  };
}

function asset(item: Row, title: string): Display {
  const mime = text(item.mime || item.contentType);
  const url = text(item.url);
  const preview = mime.startsWith("image/") && url.startsWith("/api/assets/");

  return {
    title: text(item.alt || item.name || item.caption) || title,
    meta: [mime, text(item.key), text(item.credit)],
    image: preview ? url : undefined,
  };
}

function count(value: unknown): Tag[] {
  const total = Number(value);

  return value == null || !Number.isFinite(total)
    ? []
    : [{ label: `${total} ${total === 1 ? "questão" : "questões"}` }];
}

function institution(item: Row) {
  const board = item.institution as Row | undefined;
  const name = text(board?.shortName || board?.name);

  return name || text(item.institutionSlug).toLocaleUpperCase("pt-BR");
}

function text(value: unknown) {
  return typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";
}
