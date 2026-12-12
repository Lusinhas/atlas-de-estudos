export const resources: Record<string, [string, string]> = {
  categorias: ["areas", "Categorias"],
  disciplinas: ["courses", "Disciplinas"],
  etapas: ["modules", "Etapas"],
  aulas: ["lessons", "Aulas"],
  questoes: ["questions", "Questões"],
  redacoes: ["essays", "Redações"],
  provas: ["exams", "Provas"],
  instituicoes: ["institutions", "Instituições"],
  arquivos: ["assets", "Arquivos"],
};

const aliases = new Map([
  ["acervo", "arquivos"],
  ["midias", "arquivos"],
  ["propostas", "redacoes"],
  ["imagens", "arquivos"],
  ["exportar", "transferir"],
  ["importar", "transferir"],
  ["transferencia", "transferir"],
  ["senha", "conta"],
]);

const tools = new Set([
  "",
  "auditoria",
  "conta",
  "estudantes",
  "identidade",
  "politicas",
  "secoes",
  "transferir",
]);
export const newRecords = new Set(["novo", "nova", "criar"]);

export function editorRoute(url: URL) {
  const [, , part = "", record = "", mode = "", ...extra] = url.pathname
    .replace(/\/$/, "")
    .split("/");
  const section = aliases.get(part) ?? part;
  const collection = Object.hasOwn(resources, section);
  let id = "";

  try {
    id = record ? decodeURIComponent(record) : url.searchParams.get("id") || "";
  } catch {
    throw Object.assign(new Error(), { status: 400 });
  }

  if (
    extra.length ||
    (!collection && (!tools.has(section) || record || mode)) ||
    (mode && (mode !== "pistas" || section !== "questoes" || !id || newRecords.has(id)))
  ) {
    throw Object.assign(new Error(), { status: 404 });
  }

  return { section, id: collection ? id : "", mode };
}
