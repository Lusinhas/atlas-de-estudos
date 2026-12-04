import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { prepareStudy } from "../src/preparation";
import { paths } from "./paths";

async function main(args: string[]) {
  const { archive, source, output } = paths(args);
  const { count, sql } = await prepareStudy(archive, source);

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, sql);

  console.log(`${count} materiais de aula gravados em ${output}`);
}

if (import.meta.main) {
  await main(process.argv.slice(2));
}
