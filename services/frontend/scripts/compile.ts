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
    plugins: [
      {
        name: "renderer",
        setup(builder) {
          builder.onResolve({ filter: /^react(?:-dom)?(?:\/.*)?$/ }, (args) => {
            const specifier =
              args.path === "react-dom/server" ? "react-dom/server.edge" : args.path;
            return { path: Bun.resolveSync(specifier, process.cwd()) };
          });
        },
      },
    ],
    naming: { entry: name, asset: "[name]-[hash].[ext]" },
    conditions: server ? ["worker", "workerd", "browser"] : ["browser"],
    drop: ["debugger"],
  });
  if (!result.success) {
    throw new AggregateError(result.logs, `Falha ao compilar ${entry}`);
  }
}
