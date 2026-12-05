import { readdir } from "node:fs/promises";
import { join } from "node:path";

const supplements = new Map([
  ["rehype-katex@7.0.1", "licenses/remark.txt"],
  ["remark-math@6.0.0", "licenses/remark.txt"],
]);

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

export async function packageNotice(directory: string) {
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
  const extra = supplements.get(label);

  if (extra) {
    supplied.push(extra);
  }

  if (!supplied.length) {
    throw new Error(`Falta o texto da licença de ${label}.`);
  }

  const texts = await Promise.all(supplied.map((file) => Bun.file(file).text()));

  if (name === "lucide-react" && texts.some((text) => text.includes("Feather (MIT)"))) {
    texts.push(await Bun.file("licenses/feather.txt").text());
  }

  return { label, texts };
}
