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
