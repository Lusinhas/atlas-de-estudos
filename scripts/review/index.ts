import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { options } from "../extract/command";
import { review } from "./output";

const { values } = parseArgs({
  args: process.argv.slice(2),
  options: {
    batch: { type: "string" },
    runs: { type: "string", default: "dist/extracao" },
    out: { type: "string", default: "dist/conferencia" },
    catalog: { type: "string" },
    help: { type: "boolean", short: "h" },
  },
});

if (values.help) {
  console.log(
    "bun run review:questions --batch cadernos.json " +
      "[--runs dist/extracao] [--out dist/conferencia] [--catalog questions.ndjson]",
  );
} else {
  if (!values.batch) {
    throw new Error("Informe o manifesto com --batch cadernos.json.");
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
