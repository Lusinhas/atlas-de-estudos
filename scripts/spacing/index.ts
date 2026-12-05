import { readFileSync, writeFileSync } from "node:fs";
import { extname, relative, resolve } from "node:path";

import { rustSpacing } from "./rust/index.ts";
import { sourceFiles } from "./source/index.ts";
import { scriptSpacing } from "./typescript/index.ts";

const root = resolve(import.meta.dirname, "../..");

export async function verify(write: boolean) {
  const files = sourceFiles(root);
  const scripts = await scriptSpacing(files.filter((file) => extname(file) !== ".rs"));
  const messages: string[] = [];

  for (const file of files) {
    const spacing = scripts.get(file) ?? rustSpacing(readFileSync(file, "utf8"));
    const lines = spacing.lines();

    if (lines.length === 0) {
      continue;
    }
    if (write) {
      if (readFileSync(file, "utf8") !== spacing.source) {
        throw new Error(`Arquivo alterado durante a verificação: ${file}.`);
      }
      writeFileSync(file, spacing.apply());
    }

    const path = relative(root, file);
    const location = write ? path : `${path}:${lines.join(",")}`;
    messages.push(location);
  }

  return messages;
}

if (import.meta.main) {
  const write = process.argv.includes("--write");
  const errors = await verify(write);
  if (errors.length > 0) {
    const label = write ? "Espaçamento corrigido" : "Espaçamento a corrigir";
    process.stdout.write(`${label}\n${errors.join("\n")}\n`);
    if (!write) {
      process.exitCode = 1;
    }
  } else {
    process.stdout.write("Espaçamento verificado.\n");
  }
}
