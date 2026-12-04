import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { base, readerBundle, workerBundle } from "./bundles";
import { inventory, watchInputs } from "./manifest";

export async function compileReader(web: string, output: string) {
  const assets = join(output, base, "assets");
  const template = join(web, "data/offline/reader.html");
  const document = base.slice(1) + "/leitor.html";
  await mkdir(assets, { recursive: true });
  await copyFile(template, join(output, document));

  const reader = await readerBundle(web, assets);
  const names = reader.outputs.map((file) =>
    relative(output, file.path).replaceAll("\\", "/"),
  );
  const files = [document, ...names].sort();
  const manifest = await inventory(output, files);
  const urls = files.map((name) => "/" + name);
  const worker = await workerBundle(web, output, manifest.cache, urls);
  const description = base.slice(1) + "/assets/shell.json";
  await writeFile(join(output, description), JSON.stringify(manifest));

  const compiler = ["index.ts", "bundles.ts", "manifest.ts", "reader.ts"].map((name) =>
    join(import.meta.dir, name),
  );
  const inputs = await watchInputs(web, [
    template,
    join(web, "tsconfig.json"),
    join(web, "../../tsconfig.base.json"),
    ...compiler,
    ...reader.inputs,
    ...worker.inputs,
  ]);

  return { files: [...files, description, "estudo-offline.js"].sort(), inputs };
}
