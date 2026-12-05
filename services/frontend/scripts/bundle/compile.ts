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
