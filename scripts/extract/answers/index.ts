import type { Page } from "../model";
import { grid } from "./grid";
import { marked } from "./marked";
import { AnswerBook, Legend } from "./result";
import { sumSelection, sums } from "./sums";
import { select } from "./versions";

interface Options {
  version?: string;
  kind?: "auto" | "objective" | "written" | "sum";
  expected?: number;
}

export function answers(pages: Page[], opts: Options = {}) {
  const result = new AnswerBook();

  if (
    opts.expected !== undefined &&
    (!Number.isSafeInteger(opts.expected) || opts.expected < 1)
  ) {
    result.issues.add("A contagem esperada precisa ser um inteiro positivo.");

    return result.finish();
  }

  if (opts.kind === "written") {
    return result.finish();
  }

  const symbols = new Legend(pages);
  const printed = opts.kind === "sum" ? [] : marked(pages, symbols);
  const entries =
    opts.kind === "sum"
      ? sumSelection(sums(pages, symbols), opts.version)
      : printed.length
        ? printed
        : grid(pages, symbols);

  for (const item of select(entries, opts.version, result.issues, printed.length > 0)) {
    result.add(item);
  }

  if (!entries.length) {
    const kind = opts.kind === "sum" ? "de somatório" : "objetiva";
    result.issues.add(`Nenhuma resposta ${kind} identificada no documento.`);
  }

  return result.finish(opts.expected);
}
