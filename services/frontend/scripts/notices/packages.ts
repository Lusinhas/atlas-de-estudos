import { readdir } from "node:fs/promises";
import { join } from "node:path";

import type { NoticeCache } from "./cache";
import { feather, upstreamLicense } from "./sources";

export function contributors(builds: Bun.BuildOutput[]) {
  const directories = new Set<string>();

  for (const { metafile } of builds) {
    if (!metafile) {
      throw new Error("Falta o grafo de módulos para identificar as licenças.");
    }

    for (const output of Object.values(metafile.outputs)) {
      for (const [source, contribution] of Object.entries(output.inputs)) {
        const directory = source.match(
          /^(.*\bnode_modules\/(?:@[^/]+\/)?[^/]+)\//,
        )?.[1];

        if (directory && contribution.bytesInOutput > 0) {
          directories.add(directory);
        }
      }
    }
  }

  return [...directories].sort();
}

export async function packageNotice(
  directory: string,
  cache: Pick<NoticeCache, "read">,
) {
  const { name, version } = await Bun.file(join(directory, "package.json")).json();
  const label = `${name}@${version}`;
  const supplied = (await readdir(directory, { withFileTypes: true }))
    .filter(
      (file) =>
        file.isFile() &&
        /^(?:licen[cs]e|copying|notice|copyright)(?:[. _-]|$)/i.test(file.name),
    )
    .map((file) => join(directory, file.name))
    .sort();
  const texts = await Promise.all(supplied.map((file) => Bun.file(file).text()));

  if (!texts.length) {
    const source = upstreamLicense(label);
    if (!source) {
      throw new Error(`Falta o texto da licença de ${label}.`);
    }

    texts.push(new TextDecoder().decode(await cache.read(source)));
  }

  if (
    name === "lucide-react" &&
    texts.some((text) => text.includes("Feather (MIT)")) &&
    !texts.some(
      (text) =>
        text.includes("Cole Bemis") && text.includes("Permission is hereby granted"),
    )
  ) {
    texts.push(new TextDecoder().decode(await cache.read(feather)));
  }

  return { label, texts };
}
