import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function migrationStatements(): string[] {
  const data = join(import.meta.dir, "../../data");
  const directory = join(data, "migrations");
  const files = readdirSync(directory)
    .filter((file) => file.endsWith(".sql"))
    .sort();
  const statements = files.flatMap((file) =>
    readFileSync(join(directory, file), "utf8").split("--> statement-breakpoint"),
  );
  const index = readFileSync(join(directory, "0005_questions.sql"), "utf8");
  const seed = readFileSync(join(data, "seed.sql"), "utf8");

  return [...statements, index, seed, seed]
    .map((statement) => statement.trim())
    .filter(Boolean);
}
