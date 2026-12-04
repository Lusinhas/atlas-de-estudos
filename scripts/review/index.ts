import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { options } from "../extract/command";
import { review } from "./output";

const { values } = parseArgs({
  args: process.argv.slice(2),
  options: {
    batch: { type: "string" },
    runs: { type: "string" },
    out: { type: "string" },
    catalog: { type: "string" },
    help: { type: "boolean" },
  },
});

if (values.help) {
  console.log(
    "bun run review:questions --batch cadernos.json --runs dist/extracao --out dist/conferencia [--catalog questions.ndjson]",
  );
} else {
  if (!values.batch || !values.runs || !values.out) {
    throw new Error("Informe --batch, --runs e --out.");
  }

  const args = ["--batch", values.batch, "--out", values.runs];

  if (values.catalog) {
    args.push("--catalog", values.catalog);
  }

  const jobs = await options(args);

  if (!jobs) {
    throw new Error("Manifesto ausente.");
  }

  console.log(
    JSON.stringify(await review(jobs.entries, jobs.directory, resolve(values.out))),
  );
}
