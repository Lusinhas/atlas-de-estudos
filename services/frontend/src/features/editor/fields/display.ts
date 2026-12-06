import type { Row } from "~/features/editor/session";
import { kinds } from "~/features/study/course";
import { excerpt } from "~/ui/text/excerpt";

const questionKinds: Record<string, string> = {
  objetiva: "Objetiva",
  discursiva: "Discursiva",
  somatorio: "Somatório",
};

export function recordDisplay(section: string, item: Row) {
  const board = item.institution as Row | undefined;
  const institution =
    text(board?.shortName || board?.name) ||
    text(item.institutionSlug).toLocaleUpperCase("pt-BR");
  const year = text(item.year ?? item.examYear);
  const title = text(item.title || item.name || item.key || item.id);
  const kind = text(item.kind);

  switch (section) {
    case "aulas":
      return {
        title,
        meta: [text(item.courseTitle), text(item.moduleTitle), kinds[kind]],
      };
    case "questoes": {
      const number = item.number == null ? "Questão" : `Questão ${text(item.number)}`;
      const statement = text(item.statementPreview || item.statementText);
      const summary = excerpt(statement, { limit: 230, keepCitation: true });
      const solution = item.hasSolution === true || item.hasSolution === 1;

      return {
        title: [institution, year, number].filter(Boolean).join(" · "),
        meta: [questionKinds[kind], solution ? "Com resolução" : ""],
        summary,
      };
    }
    case "redacoes":
      return { title, meta: [institution, year, text(item.theme)] };
    case "provas":
      return {
        title,
        meta: [[institution, year, text(item.phase)].filter(Boolean).join(" · ")],
      };
    default:
      return {
        title: text(item.alt || item.name || item.caption) || title,
        meta: [kind, text(item.contentType), text(item.credit)],
      };
  }
}

function text(value: unknown) {
  return typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";
}
