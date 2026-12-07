import { identityPath } from "~/features/identity/session/navigation";

const sections = {
  aulas: "study",
  treinos: "study",
  questoes: "practice",
  provas: "practice",
  redacoes: "practice",
  simulados: "practice",
  caderno: "notebook",
  sincronizar: "notebook",
  admin: "editor",
} as const;

export function section(path: string) {
  if (path === "/" || path === "/busca") {
    return path === "/" ? "home" : "search";
  }

  if (identityPath(path)) {
    return "identity";
  }

  const key = path.split("/")[1] ?? "";

  return Object.hasOwn(sections, key) ? sections[key as keyof typeof sections] : null;
}

const sheets = [
  "ui",
  "home",
  "study",
  "practice",
  "notebook",
  "search",
  "identity",
  "account",
  "verification",
  "editor",
  "documentation",
] as const;
const shell: readonly string[] = ["ui", "search"];
const sheetGroups: Record<string, readonly string[]> = {
  home: ["home"],
  study: ["study"],
  practice: ["practice"],
  notebook: ["notebook"],
  reader: ["study", "practice", "notebook"],
  identity: ["identity", "account", "verification"],
  editor: ["identity", "account", "verification", "editor"],
  documentation: ["documentation"],
};

export const styleSheets = sheets;

export function sheetsFor(view: string | null | undefined) {
  const wanted = new Set([...shell, ...(sheetGroups[view ?? ""] ?? [])]);

  return sheets.filter((sheet) => wanted.has(sheet));
}
