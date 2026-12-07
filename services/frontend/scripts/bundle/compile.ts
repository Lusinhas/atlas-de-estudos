import { rm } from "node:fs/promises";
import { basename } from "node:path";
import { sheetsFor, styleSheets } from "~/application/routing/section";

type Options = Pick<Bun.BuildConfig, "conditions" | "define" | "plugins" | "splitting">;

export async function compile(
  entry: string,
  outdir: string,
  name: string,
  options: Options = {},
) {
  const result = await Bun.build({
    target: "browser",
    format: "esm",
    minify: true,
    entrypoints: [entry],
    outdir,
    external: ["/fonts/*", "/art/*", "/math/*"],
    naming: {
      entry: name,
      chunk: "modules/[hash].[ext]",
      asset: "[name]-[hash].[ext]",
    },
    conditions: ["browser"],
    drop: ["debugger"],
    ...options,
    metafile: true,
    banner: "/*! Atlas de Estudos · /licenses.txt */",
    define: { "process.env.NODE_ENV": '"production"', ...options.define },
  });

  if (!result.success) {
    throw new AggregateError(result.logs, `Falha ao compilar ${entry}`);
  }

  return result;
}

export async function stylesheets() {
  await rm("dist/styles", { recursive: true, force: true });
  const files: Record<string, string> = {};

  for (const sheet of styleSheets) {
    const { outputs } = await compile(
      `src/styles/${sheet}/index.ts`,
      "dist/styles",
      `${sheet}-[hash].[ext]`,
    );

    for (const output of outputs) {
      if (output.path.endsWith(".css")) {
        files[sheet] = `/styles/${basename(output.path)}`;
      } else {
        await rm(output.path, { force: true });
      }
    }
  }

  return { files, reader: sheetsFor("notebook").map((sheet) => files[sheet]) };
}
