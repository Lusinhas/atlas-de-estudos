import { readdir } from "node:fs/promises";
import { join, resolve, sep } from "node:path";

export interface Component {
  name: string;
  version: string;
  license: string | null;
  directory: string;
  declared?: string | null;
}

const notice =
  /^(?:licen[cs]e|copying|copyright(?:notice)?|notice|unlicense)(?:[-_. ]|$)/i;

export async function report(components: Component[]) {
  const labels: string[] = [];
  const texts = new Map<string, string[]>();

  for (const component of components) {
    const label = `${component.name} ${component.version}`;
    labels.push(`${label} — ${component.license ?? "Licença no arquivo declarado"}`);

    for (const file of await licenseFiles(component)) {
      const content = await Bun.file(join(component.directory, file)).text();
      const notices = texts.get(content) ?? [];
      notices.push(`${label} · ${file}`);
      texts.set(content, notices);
    }
  }

  return [
    "Atlas de Estudos · Avisos de terceiros do Worker backend",
    "Veja LICENSE-ATLAS para a licença do Atlas e rust/ para a biblioteca padrão.",
    "",
    ...labels,
    ...[...texts].flatMap(([content, notices]) => ["", ...notices, "", content]),
    "",
  ].join("\n");
}

async function licenseFiles(component: Component) {
  const files = (await readdir(component.directory, { withFileTypes: true }))
    .filter((item) => item.isFile() && notice.test(item.name))
    .map((item) => item.name);

  if (component.declared) {
    const path = resolve(component.directory, component.declared);

    if (!path.startsWith(component.directory + sep)) {
      throw new Error(`Licença fora do pacote: ${component.name}`);
    }

    files.push(component.declared);
  }

  if (!files.length) {
    throw new Error(
      `Nenhum texto de licença no pacote ${component.name} ${component.version}.`,
    );
  }

  return [...new Set(files)].sort();
}
