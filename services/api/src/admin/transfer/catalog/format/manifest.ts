import { invalid, isRow, type Row } from "../../../../runtime";
import { decode, type Entries } from "../../archive";

export type Section = (typeof sections)[number];

export type Package = Record<Section, Row[]>;

export const sections = [
  "institutions",
  "subjects",
  "assets",
  "exams",
  "lessons",
  "essays",
  "questions",
] as const;

export function packageJson(files: Entries, path: string): unknown {
  const raw = files.get(path);

  if (!raw) {
    invalid("Arquivo ausente no pacote.");
  }

  try {
    return JSON.parse(decode.decode(raw));
  } catch {
    return invalid("JSON inválido no pacote.");
  }
}

export function packageHeader(files: Entries) {
  const manifest = packageJson(files, "manifest.json");

  if (
    !isRow(manifest) ||
    manifest.format !== "atlas-package" ||
    manifest.version !== 1
  ) {
    invalid("Formato de pacote inválido.");
  }

  return manifest;
}

export function readManifest(files: Entries, manifest = packageHeader(files)) {
  const paths = manifest.files;

  if (paths !== undefined && !isRow(paths)) {
    invalid("Lista de arquivos inválida.");
  }

  const content: Package = {
    assets: [],
    essays: [],
    exams: [],
    institutions: [],
    lessons: [],
    questions: [],
    subjects: [],
  };

  for (const section of sections) {
    const path = paths?.[section];

    if (path !== undefined && typeof path !== "string") {
      invalid("Caminho de arquivo inválido.");
    }

    const items = path ? packageJson(files, path) : (manifest[section] ?? []);

    if (!Array.isArray(items) || !items.every(isRow)) {
      invalid();
    }

    content[section] = items;
  }

  return {
    source: String(manifest.source ?? "atlas"),
    content,
    volume: manifest.volume,
  };
}

export function selected(query: URLSearchParams) {
  const names = query.get("types")?.split(",") ?? [...sections];

  if (
    !names.every((value): value is Section => sections.some((item) => item === value))
  ) {
    invalid("Tipo de exportação inválido.");
  }

  return names;
}
