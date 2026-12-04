import { signature } from "../../archive/introductions";
import { type Line, opening, sequences } from "./sequence";

export { opening } from "./sequence";

type Block = { type: string; text?: string };

export async function planIntroduction(
  data: unknown,
  blocks: Block[],
  missingTitle = false,
) {
  const revision = opening.safeParse(data);

  if (!revision.success) {
    return undefined;
  }

  const { title, legacy, corrected } = sequences(revision.data);
  const candidates = [[title, ...legacy], legacy];

  for (const source of candidates) {
    const start = locate(blocks, source);

    if (start >= 0) {
      return build(
        blocks.slice(start, start + source.length),
        start,
        source,
        corrected,
      );
    }
  }

  const start = locate(blocks, corrected);

  if (start < 0) {
    return undefined;
  }

  const source = missingTitle ? legacy : [title, ...legacy];
  const original = source.map((line) => blocks[start + corrected.indexOf(line)]);

  return build(original, start, source, corrected);
}

function locate(blocks: Block[], lines: Line[]) {
  return blocks.findIndex((_, start) =>
    lines.every((line, i) => {
      const block = blocks[start + i];

      return block?.type === line.type && block.text === line.text;
    }),
  );
}

async function build(
  blocks: (Block | undefined)[],
  start: number,
  source: Line[],
  corrected: Line[],
) {
  const order = corrected.map((line) => source.indexOf(line));
  const expected = order.map((offset, index) =>
    offset < 0 ? { ...corrected[index], level: 2 } : blocks[offset],
  );
  const [before, after] = await Promise.all([signature(blocks), signature(expected)]);

  if (!before || !after) {
    throw new Error("Bloco inválido na introdução da aula.");
  }

  return {
    before,
    after,
    start,
    order,
    ...(order[0] === -1 && { heading: corrected[0]?.text }),
  };
}
