import { reading } from "../../layout";
import { choiceMark, type Page } from "../../model";
import type { Entry, Legend } from "../result";
import { foreign, labels } from "../versions";

const question = /^(\*?)\s*(?:QUEST[AÃ]O\s*(\d{1,3})\b|(\d{1,3})\s*[-–]\s)/iu;

export function marked(pages: Page[], symbols: Legend): Entry[] {
  const marked = pages.some((p) => p.lines.some((l) => choiceMark(l.text)?.selected));

  if (!marked) {
    return [];
  }

  const output: Entry[] = [];
  const lines = reading(pages);
  let group: string[] = [];
  let current = 0;

  for (const line of lines) {
    const text = line.text.trim();
    const ids = foreign(text);
    const version = ids.length ? ids : labels(text);

    if (version.length) {
      group = version;
      current = 0;
      continue;
    }

    const start = question.exec(`${text} `);

    if (start) {
      current = Number(start[2] ?? start[3]);

      if (start[1] && symbols.cancels(start[1], current)) {
        output.push({ number: current, value: "ANULADA", group });
      }

      continue;
    }

    const choice = choiceMark(text);

    if (current && choice?.selected) {
      output.push({ number: current, value: choice.letter, group });
    }
  }

  return output;
}
