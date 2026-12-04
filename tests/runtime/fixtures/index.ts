import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function statements(database: string) {
  const migrations = join(database, "data", "migrations");
  const schema = sql(migrations, "--> statement-breakpoint");
  const content = sql(import.meta.dir, ";\n");

  return [...schema, ...content];
}

function sql(directory: string, separator: string) {
  const names = readdirSync(directory)
    .filter((name) => name.endsWith(".sql"))
    .sort();

  return names.flatMap((name) =>
    readFileSync(join(directory, name), "utf8")
      .split(separator)
      .map((value) => value.trim())
      .filter(Boolean),
  );
}
