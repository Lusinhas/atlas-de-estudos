import { record, rows, text } from "~/appearance/parity/catalog/fields";

export function material(data: unknown, course: string, slug: string) {
  const lesson = record(record(data).lesson);
  const path = `${course}/${slug}`;

  if (lesson.urlSlug !== slug || record(lesson.course).slug !== course) {
    throw new Error(`A aula devolvida pelo catálogo não corresponde a ${path}.`);
  }

  const blocks = rows(lesson.content);
  const first = blocks.findIndex(
    (block) => block.type === "heading" && block.level === 2,
  );
  const chapter = blocks[first];
  const paragraph = blocks
    .slice(first + 1)
    .find((block) => block.type === "paragraph" && !block.activity);

  if (!chapter || !paragraph) {
    throw new Error(
      `A aula ${path} precisa ter um capítulo e um parágrafo de leitura.`,
    );
  }

  return {
    title: text(lesson.title, `o título da aula ${path}`),
    chapter: text(chapter.text, `o título do capítulo de ${path}`),
    opening: text(paragraph.text, `o texto do capítulo de ${path}`)
      .split(/\s+/)
      .slice(0, 10)
      .join(" "),
  };
}
