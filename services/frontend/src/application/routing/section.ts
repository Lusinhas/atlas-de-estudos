import { identityPath } from "~/features/identity/session/navigation";
import type { Snapshot } from "./request";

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
  "factors",
  "editor",
  "documentation",
] as const;
const shell: readonly string[] = ["ui", "search", "identity", "factors"];
const sheetGroups: Record<string, readonly string[]> = {
  home: ["home"],
  study: ["study"],
  practice: ["practice"],
  notebook: ["notebook"],
  reader: ["study", "practice", "notebook"],
  identity: ["identity", "account", "factors"],
  editor: ["identity", "account", "factors", "editor"],
  documentation: ["documentation"],
};

const folders: Partial<Record<(typeof sheets)[number], string>> = {
  account: "identity/account",
};

export const styleSheets = sheets;

export function sheetFolder(sheet: (typeof sheets)[number]) {
  return folders[sheet] ?? sheet;
}

export function sheetsFor(view: string | null | undefined) {
  const wanted = new Set([...shell, ...(sheetGroups[view ?? ""] ?? [])]);

  return sheets.filter((sheet) => wanted.has(sheet));
}

const listings = new Set([
  "/aulas",
  "/busca",
  "/provas",
  "/questoes",
  "/redacoes",
  "/redacoes/modelos",
  "/redacoes/repertorios",
]);

export function isListing(page: Snapshot) {
  if (page.status !== 200 || page.landing) {
    return false;
  }

  const path = new URL(page.url).pathname;
  return listings.has(path) || /^\/provas\/[^/]+\/\d{4}$/.test(path);
}
