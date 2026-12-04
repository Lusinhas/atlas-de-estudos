import { resolve } from "node:path";
import { readEditions } from "../editions/source";
import { type Options, Wrangler, write } from "../runtime";
import { reviews } from "../transcripts/catalog";
import { wordingStatements } from "./cleanup";
import { sourceNotices } from "./source";

export function reconcileWording(options: Options) {
  const { bank } = readEditions();
  const notices = sourceNotices(bank.questions);
  const statements = wordingStatements(reviews(undefined, notices));
  const file = resolve(options.out, "wording.sql");
  write(file, statements.join("\n") + "\n");

  if (!options.dry && statements.length) {
    new Wrangler(options).apply(file);
  }

  console.log(JSON.stringify({ file, statements: statements.length }));
}
