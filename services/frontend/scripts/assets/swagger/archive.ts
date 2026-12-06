import type { NoticeCache } from "../../notices/cache";
import { type Distribution, terms } from "./sources";

type Files = Map<string, File>;
const notice =
  /^(?:(?:licen[cs]e|notice|copying|unlicense|copyright)(?:[-_. ].+)?|licen[cs]es\/[^/]+)$/i;

export async function notices(
  cache: NoticeCache,
  pkg: Distribution,
): Promise<[string, string][]> {
  const files = await new Bun.Archive(await cache.read(pkg)).files();
  const result: [string, string][] = [];

  for (const path of [...files.keys()].sort()) {
    const relative = path.slice(path.indexOf("/") + 1);

    if (notice.test(relative)) {
      result.push([relative, await text(files, path)]);
    }
  }

  return result.length ? result : declared(cache, pkg, files);
}

async function declared(
  cache: NoticeCache,
  pkg: Distribution,
  files: Files,
): Promise<[string, string][]> {
  const readme = [...files.keys()].find((path) => /^[^/]+\/readme\.md$/i.test(path));
  const data = readme ? await text(files, readme) : "";
  const label = readme?.slice(readme.indexOf("/") + 1);
  const id = `${pkg.name}@${pkg.version}`;

  if (id === "format@0.2.2" || id === "short-unique-id@5.3.2") {
    const section = data
      .match(
        /(?:^|\n)(?:## License\r?\n|License\r?\n=+\r?\n)([\s\S]+?)(?=\n## |$)/i,
      )?.[1]
      ?.trim();
    if (label && section?.includes("Copyright")) {
      const entry: [string, string] = [`${label} (License)`, section];

      return id === "format@0.2.2"
        ? [[entry[0], `${section}\n\n${await mit(cache)}`]]
        : [entry, ["Apache-2.0", await license(cache, "Apache-2.0")]];
    }
  }

  if (id === "toggle-selection@1.0.6") {
    const meta = JSON.parse(await text(files, "package/package.json"));
    const credit = data
      .split(/\r?\n/)
      .find((line) => line.startsWith("All credits go to "));

    if (typeof meta.author === "string" && meta.license === "MIT" && credit) {
      const label = "package.json (author and license) / README.md (credits)";
      const creditText = `Author: ${meta.author}\n${credit}\nLicense: ${meta.license}`;

      return [[label, `${creditText}\n\n${await mit(cache)}`]];
    }
  }

  throw new Error(`A distribuição ${id} não fornece avisos reconhecidos.`);
}

function license(cache: NoticeCache, id: keyof typeof terms) {
  return cache.read(terms[id]).then((source) => new TextDecoder().decode(source));
}

async function mit(cache: NoticeCache) {
  const canonical = await license(cache, "MIT");
  const start = canonical.indexOf("Permission is hereby granted");

  if (start < 0) {
    throw new Error("O texto oficial da licença MIT mudou.");
  }

  return canonical.slice(start);
}

async function text(files: Files, path: string) {
  const file = files.get(path);

  if (!file) {
    throw new Error(`Arquivo ausente nos avisos do Swagger: ${path}.`);
  }

  return file.text();
}
