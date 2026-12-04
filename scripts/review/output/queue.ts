import type { Book, Extracted, Supplied } from "../archive";
import { differences, type Passages } from "../content";

export function entry(
  row: Extracted,
  book: Book,
  source: Supplied | undefined,
  passages: Passages,
) {
  const reader = `${book.job.id}/${row.label}`;
  const changes = differences(row, source);
  const alerts = [...row.issues];
  const support = passages.link(row.context, reader);
  const supplied = source ? passages.link(source.context, reader) : null;
  const pages = new Set(row.pages);
  const drawings = book.proof.images.filter(
    (p) =>
      p.owners.some((owner) => owner.startsWith(`${row.label}/`)) ||
      (!p.owners.length && pages.has(p.page)),
  );

  if (
    (row.choices.length || book.job.kind === "sum" || book.job.kind === "objective") &&
    (!row.officialAnswer ||
      !source?.answer ||
      row.officialAnswer.trim().toUpperCase() !== source.answer.trim().toUpperCase())
  ) {
    alerts.push("Conferir o gabarito e a versão da prova.");
  }

  if (book.proof.ocrPages.some((p) => pages.has(p))) {
    alerts.push("Página digitalizada com OCR.");
  }

  if (!row.pages.length) {
    alerts.push("Página do original ausente.");
  }

  if (
    drawings.length ||
    (source && containsFigure([source.statement, source.context, source.choices]))
  ) {
    alerts.push("Conferir os recortes na página do caderno.");
  }

  return {
    status: "pending",
    exam: book.job.id,
    number: row.number,
    sourceKey: row.sourceKey ?? null,
    difficulty: source?.difficulty ?? row.difficulty ?? null,
    pages: row.pages,
    pdfSha256: book.pdfSha256,
    keySha256: book.keySha256 ?? null,
    officialAnswer: row.officialAnswer ?? null,
    route: changes.length || alerts.length ? "revisao" : "autoria",
    differences: changes,
    issues: alerts,
    support,
    statement: row.statement,
    choices: row.choices,
    ...(source && changes.length
      ? {
          catalog: {
            support: supplied,
            statement: changes.some((field) => field.endsWith("enunciado"))
              ? source.statement
              : undefined,
            choices: source.choices.filter(({ letter }) =>
              changes.some(
                (field) =>
                  field === "quantidade de alternativas" ||
                  field.endsWith("alternativa " + letter),
              ),
            ),
          },
        }
      : {}),
  };
}

function containsFigure(value: unknown): boolean {
  if (!value || typeof value !== "object") {
    return false;
  }

  if (
    ("type" in value && value.type === "figure") ||
    ("assetKey" in value && value.assetKey)
  ) {
    return true;
  }

  return Object.values(value).some(containsFigure);
}
