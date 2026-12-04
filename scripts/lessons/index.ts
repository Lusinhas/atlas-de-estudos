import { review } from "./archive";

const [input, output, source = "../atlas-content-source/lessons.ndjson"] =
  process.argv.slice(2);

if (!input || !output) {
  throw new Error(
    "Uso: bun scripts/lessons/index.ts origem.zip saida.zip [aulas.ndjson]",
  );
}

console.log(review(input, output, source));
