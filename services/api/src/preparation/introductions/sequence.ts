import { z } from "zod";

const text = z.string().min(1);
export const opening = z.object({
  openingHeading: text,
  paragraphs: text.array().min(1),
  paragraphHeadings: text.nullable().array(),
});
export type Opening = z.infer<typeof opening>;
export type Line = { type: "heading" | "paragraph"; text: string };

export function sequences(data: Opening) {
  if (data.paragraphs.length !== data.paragraphHeadings.length + 1) {
    throw new Error(`Subtítulos sem parágrafo correspondente: ${data.openingHeading}`);
  }

  const title: Line = { type: "heading", text: data.openingHeading };
  const paragraphs: Line[] = data.paragraphs.map((text) => ({
    type: "paragraph",
    text,
  }));
  const headings = data.paragraphHeadings.map((text): Line | undefined =>
    text ? { type: "heading", text } : undefined,
  );
  const legacy = paragraphs.flatMap((p, i) => pair(headings[i], p));
  const corrected = [title, ...paragraphs.flatMap((p, i) => pair(headings[i - 1], p))];

  return { title, legacy, corrected };
}

function pair(heading: Line | undefined, paragraph: Line) {
  return heading ? [heading, paragraph] : [paragraph];
}
