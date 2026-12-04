import type { Row } from "../../content/schema";
import { questionText } from "../../runtime";
import type { Reading } from "../catalog";
import type { Solutions } from "../solutions/apply";
import { matches, stamp } from "./snapshot";

export function applyQuestion(
  row: Row,
  choices: Row[],
  review: Reading,
  solutions: Solutions,
) {
  const order = [...choices].sort((a, b) => Number(a.position) - Number(b.position));
  const original = review.original ?? review.before;
  const current = {
    statement: row.statement,
    context: row.context ?? null,
    answer: row.answer ?? null,
    choices: order.map(({ letter, position, content, asset_id: asset }) => ({
      letter,
      position,
      content,
      asset,
    })),
  };

  if (!matches(current, review) || original.choices?.length !== order.length) {
    return;
  }

  for (const [index, item] of original.choices.entries()) {
    const prior = order[index];

    if (!prior || prior.letter !== item.letter || prior.position !== item.position) {
      throw new Error(
        `A revisão mudaria a identidade das alternativas de ${review.key}.`,
      );
    }

    prior.content = item.content;
    prior.asset_id = item.asset;
  }

  if ((review.original || review.previous?.body) && original.statement) {
    row.statement_text = questionText({
      ...original,
      statement: original.statement,
      choices: original.choices,
    });
  }

  row.statement = original.statement;
  row.context = original.context;
  row.answer = original.answer;

  if (
    solutions.apply(row, review.solution, review.formatted, review.previous?.solution)
  ) {
    if (review.solution) {
      row.has_solution = 1;
    }

    stamp(row, review);
  }
}
