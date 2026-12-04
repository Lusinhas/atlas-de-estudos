import type { Bank, Row } from "../content/schema";

export type Sample = {
  key: string;
  board: string;
  year: number;
  phase: string;
  kind: string;
  previous: string;
  source: string;
  fields: Row;
};

export function samples(exams: Bank["exams"]) {
  const result: Sample[] = [];

  for (const exam of exams) {
    const { sampleSourceUrl, ...fields } = exam.metadata ?? {};

    if (typeof sampleSourceUrl !== "string") {
      continue;
    }

    const source = new URL(sampleSourceUrl);
    const fragment = source.hash;
    source.hash = "";

    if (!/^#page=[1-9]\d*$/.test(fragment) || source.href !== exam.sourceUrl) {
      throw new Error(`A amostra diverge do caderno impresso: ${exam.sourceKey}`);
    }

    result.push({
      key: exam.sourceKey,
      board: exam.institutionSlug,
      year: exam.year,
      phase: exam.phase,
      kind: exam.kind,
      previous: sampleSourceUrl,
      source: source.href,
      fields,
    });
  }

  return result;
}
