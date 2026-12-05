const options = { target: "browser", minify: true, format: "esm" } as const;
const define = { "process.env.NODE_ENV": '"production"' };

export async function compile(
  entry: string,
  outdir: string,
  name: string,
  server = false,
) {
  const result = await Bun.build({
    ...options,
    entrypoints: [entry],
    outdir,
    define,
    external: ["/fonts/*", "/art/*", "/math/*"],
    naming: { entry: name, asset: "[name]-[hash].[ext]" },
    conditions: server ? ["worker", "workerd", "browser"] : ["browser"],
    drop: ["debugger"],
  });

  if (!result.success) {
    throw new AggregateError(result.logs, `Falha ao compilar ${entry}`);
  }
}
