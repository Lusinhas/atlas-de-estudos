import type { Job } from "../command";
import type { Extracted, Page } from "../model";

export function select(all: Extracted[], job: Job) {
  const inSection = all.filter(
    (q) =>
      !job.section ||
      q.label.match(/^[A-Z]+/i)?.[0]?.toUpperCase() === job.section.toUpperCase(),
  );
  const requested = inSection.filter((q) => !job.only || job.only.includes(q.number));

  return requested.filter((q) => !job.skip.includes(q.number));
}

export function audit(
  job: Job,
  chosen: Extracted[],
  selectedPages: Page[],
  issues: string[],
) {
  const labels = new Set(chosen.map((q) => q.number));
  const expected =
    job.only ?? Array.from({ length: job.expected ?? 0 }, (_, i) => i + 1);
  const missing = expected.filter((n) => !labels.has(n) && !job.skip.includes(n));

  if (!job.key && chosen.some((q) => q.choices.length || job.kind === "sum")) {
    issues.push("Nenhum arquivo de gabarito foi informado.");
  }

  if (!chosen.length || missing.length) {
    issues.push("Conferir a numeração original e os limites das questões.");
  }

  if (
    selectedPages.some(
      (page) =>
        !page.ocr && (page.scan || (!page.lines.length && page.graphics.length)),
    )
  ) {
    issues.push(
      "Há páginas com figuras e sem texto extraível; conferir o original ou usar --ocr.",
    );
  }

  return { issues, missing };
}
