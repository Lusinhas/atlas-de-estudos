import { join } from "node:path";

export const base = "/caderno/sem-rede";
const fonts = { ".woff2": "file", ".woff": "file", ".ttf": "file" } as const;

export function readerBundle(web: string, output: string) {
  return bundle({
    tsconfig: join(web, "tsconfig.json"),
    entrypoints: [join(web, "src/features/offline/reader/index.ts")],
    outdir: output,
    loader: fonts,
    plugins: [
      {
        name: "native-math",
        setup(builder) {
          builder.onLoad({ filter: /katex\.min\.css$/ }, () => ({
            contents:
              ".katex-html{display:none}.katex-mathml math[display=block]{margin:.5em 0}",
            loader: "css",
          }));
        },
      },
    ],
    naming: { entry: "reader.[ext]", asset: "[name]-[hash].[ext]" },
    publicPath: base + "/assets/",
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
  });
}

export function workerBundle(
  web: string,
  output: string,
  cache: string,
  urls: string[],
) {
  return bundle({
    tsconfig: join(web, "tsconfig.json"),
    entrypoints: [join(web, "src/features/offline/worker/index.ts")],
    outdir: output,
    naming: "estudo-offline.js",
    define: {
      OFFLINE_CACHE: JSON.stringify(cache),
      OFFLINE_FILES: JSON.stringify(urls),
    },
  });
}

async function bundle(options: Bun.BuildConfig) {
  const result = await Bun.build({
    ...options,
    target: "browser",
    format: "iife",
    minify: true,
    metafile: true,
  });

  if (!result.success || !result.metafile) {
    throw new AggregateError(result.logs, "Falha ao compilar o estudo sem rede.");
  }

  return { outputs: result.outputs, inputs: Object.keys(result.metafile.inputs) };
}
