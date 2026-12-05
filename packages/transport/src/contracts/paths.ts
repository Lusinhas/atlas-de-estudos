import { canonicalQuery } from "./query";

const routes = new Map([
  ["saude", "health"],
  ["catalogo", "catalog"],
  ["painel", "dashboard"],
  ["instituicoes", "institutions"],
  ["busca", "search"],
  ["aulas", "lessons"],
  ["cursos", "courses"],
  ["estrategias", "strategies"],
  ["questoes", "questions"],
  ["provas", "exams"],
  ["redacoes", "essays"],
  ["modelos", "models"],
  ["repertorios", "repertoires"],
  ["biblioteca-redacoes", "essay-library"],
  ["treinos", "training"],
  ["treinos-surpresa", "surprise-training"],
  ["revisoes", "reviews"],
  ["afericoes", "assessments"],
  ["acervo", "assets"],
  ["cofres", "vaults"],
  ["sincronizacao", "sync"],
]);

const vault = new Map([
  ["meu", "me"],
  ["aparelhos", "devices"],
  ["autenticar", "authenticate"],
]);
const sync = new Map([
  ["enviar", "push"],
  ["receber", "pull"],
]);

export function apiPath(path: string) {
  if (
    typeof path !== "string" ||
    !path.startsWith("/api/") ||
    path.includes("\\") ||
    path.includes("#") ||
    hasControl(path, 32)
  ) {
    throw new TypeError("Informe um caminho local da API.");
  }

  const boundary = path.indexOf("?");
  const pathname = boundary < 0 ? path : path.slice(0, boundary);
  const raw = boundary < 0 ? "" : path.slice(boundary + 1);
  const [root = "", ...parts] = pathname.slice(5).split("/");

  if ([root, ...parts].some(invalidSegment)) {
    throw new TypeError("Informe um caminho local da API.");
  }

  const translated = routes.get(root);
  const [action = ""] = parts;

  if (root === "cofres") {
    parts[0] = vault.get(action) ?? action;
  } else if (root === "sincronizacao") {
    parts[0] = sync.get(action) ?? action;
  } else if (root === "acervo" && action === "midia") {
    parts[0] = "media";
  }

  const query = root === "acervo" || root === "assets" ? raw : canonicalQuery(raw);
  const suffix = boundary < 0 ? "" : `?${query}`;
  const api = [translated ?? root, ...parts].filter(Boolean).join("/");

  return `/api/${api}${suffix}`;
}

function invalidSegment(segment: string) {
  try {
    const decoded = decodeURIComponent(segment);

    return (
      !decoded ||
      decoded === "." ||
      decoded === ".." ||
      decoded.includes("\\") ||
      hasControl(decoded, 31)
    );
  } catch {
    return true;
  }
}

function hasControl(value: string, end: number) {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);

    if (code <= end || code === 127) {
      return true;
    }
  }

  return false;
}
