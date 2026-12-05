import { object, words } from "@/application/data/notebook";

export function revision(value: unknown) {
  const row = object(value);

  return {
    original: words(row.original),
    thesis: words(row.thesis),
    evidence: words(row.evidence),
    second: words(row.second),
    transfer: words(row.transfer),
    title: words(row.title),
    href: words(row.href),
    text: words(row.text),
  };
}

export type Versions = ReturnType<typeof revision>;

export function marked(original: string, thesis: string, evidence: string) {
  const first = thesis.trim();
  const second = evidence.trim();

  return Boolean(
    first &&
      second &&
      first !== second &&
      original.includes(first) &&
      original.includes(second),
  );
}
