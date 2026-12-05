import { label } from "@/application/data";
import { previewText } from "@/ui/material/preview/excerpt";
import type { DeskItem, SectionName } from "../access";
import { edition } from "./edition";

type RecordLabel = {
  title: string;
  meta: (string | false)[];
  excerpt?: string;
  difficulty?: string;
};

export function presentation(section: SectionName, row: DeskItem): RecordLabel {
  const title = text(row.title);
  const institution = board(row);
  const year = text(row.year ?? row.examYear);
  const format = label(text(row.kind));

  switch (section) {
    case "exams":
      return edition({
        identity: [institution, year, text(row.phase)],
        title,
        booklet: text(row.booklet),
        format,
        questions: row.questionCount,
      });
    case "questions":
      return {
        title:
          [institution, year, row.number != null && `Questão ${text(row.number)}`]
            .filter(Boolean)
            .join(" · ") || "Questão",
        meta: [format, row.hasSolution === true && "Com resolução"],
        difficulty: text(row.difficulty) || undefined,
        excerpt: previewText(text(row.statementPreview)),
      };
    case "lessons":
      return {
        title: title || "Aula sem título",
        meta: [text(row.courseTitle), text(row.moduleTitle), format],
      };
    case "essays":
      return {
        title: title || "Proposta de redação",
        meta: [institution, year, text(row.theme)],
      };
    default:
      return {
        title:
          text(row.alt) || text(row.name) || text(row.caption) || "Arquivo do acervo",
        meta: [text(row.kind), text(row.contentType), text(row.credit)],
      };
  }
}

function text(value: unknown) {
  return typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";
}

function board(row: DeskItem) {
  if (typeof row.institution === "object" && row.institution !== null) {
    const details = row.institution as DeskItem;

    return text(details.shortName || details.name);
  }

  return text(row.institutionSlug).toLocaleUpperCase("pt-BR");
}
