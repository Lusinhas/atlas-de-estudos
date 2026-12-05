import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { extname, relative, resolve } from "node:path";

import { sourceFiles } from "../spacing/source/index.ts";
import { rustImports } from "./analysis/index.ts";

export { rustImports } from "./analysis/index.ts";

type Metadata = {
  packages: Array<{
    manifest_path: string;
    dependencies: Array<{ name: string; rename: string | null }>;
  }>;
};

if (import.meta.main) {
  const api = resolve(import.meta.dirname, "../../services/backend");
  const manifest = resolve(api, "Cargo.toml");
  const metadata = JSON.parse(
    execFileSync(
      "cargo",
      ["metadata", "--format-version", "1", "--no-deps", "--locked", "--offline"],
      { cwd: api, encoding: "utf8" },
    ),
  ) as Metadata;
  const packageInfo = metadata.packages.find((item) => item.manifest_path === manifest);

  if (!packageInfo) {
    throw new Error("Manifesto do Rust da API ausente nos metadados do Cargo.");
  }

  const dependencies = packageInfo.dependencies.map(
    ({ name, rename }) => rename ?? name,
  );
  const files = sourceFiles(api).filter((file) => extname(file) === ".rs");
  const messages = files.flatMap((file) =>
    rustImports(readFileSync(file, "utf8"), dependencies).map(
      ({ line, message }) => `${relative(process.cwd(), file)}:${line}: ${message}`,
    ),
  );

  if (messages.length) {
    process.stderr.write(`${messages.join("\n")}\n`);
    process.exitCode = 1;
  } else {
    process.stdout.write("Imports Rust verificados.\n");
  }
}
