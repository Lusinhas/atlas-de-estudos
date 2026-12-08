import { readerPath } from "~/features/notebook/worker/policy";
import { problemTitle, sectionLink, sectionNames } from "~/ui";
import { defaultSite, type Site } from "~/ui/brand";

export interface Snapshot {
  url: string;
  title: string;
  status: number;
  data: unknown;
  site?: Site;
  landing?: boolean;
  student?: {
    restricted: boolean;
    id?: string;
    name?: string;
    editorial: boolean;
    registrationOpen?: boolean;
  };
  team?: string;
  menu?: "collapsed";
}

const entities = [
  "lesson",
  "course",
  "track",
  "essay",
  "model",
  "exam",
  "reference",
  "activity",
];

const titles: Record<string, string> = {
  simulados: "Simulados",
  offline: "Estudar sem internet",
};

const specific: Record<string, string> = {
  "/cadastro": "Criar conta de estudante",
  "/conta": "Minha conta",
  "/verificar-email": "Verificar e-mail",
  "/caderno/erros": "Caderno de erros",
  "/caderno/revisao": "Revisão espaçada",
  "/caderno/sem-rede": "Estudar sem rede",
  "/caderno/sincronizacao": "Sincronização",
  [readerPath]: "Leitura sem rede",
  "/redacoes/modelos": "Modelos de redação",
  "/redacoes/repertorios": "Repertórios de redação",
  "/treinos/estrategias": "Estratégias de prova",
};

export function pageTitle(
  url: URL,
  status: number,
  data?: unknown,
  site: Site = defaultSite,
) {
  if (status >= 400) {
    return `${problemTitle(status, !!sectionLink(url.pathname))} · ${site.name}`;
  }

  if (url.pathname === "/" && status === 200) {
    return `${site.name} · Aulas, questões e provas de vestibular`;
  }

  return `${routeTitle(url, data, site)} · ${site.name}`;
}

function routeTitle(url: URL, data: unknown, site: Site) {
  const segment = url.pathname.split("/")[1] ?? "";
  const fallback = segment.charAt(0).toUpperCase() + segment.slice(1);
  const item =
    data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  const entry = url.pathname === "/entrar" ? `Entrar no ${site.shortName}` : undefined;

  return (
    questionTitle(url, item) ||
    entityName(item) ||
    entry ||
    specific[url.pathname] ||
    sectionNames[`/${segment}`] ||
    titles[segment] ||
    fallback
  );
}

function entityName(item: Record<string, unknown>) {
  for (const key of entities) {
    const row = item[key] as { title?: unknown; name?: unknown } | undefined;
    const name = typeof row?.title === "string" && row.title ? row.title : row?.name;

    if (typeof name === "string" && name) {
      return name;
    }
  }

  return undefined;
}

function questionTitle(url: URL, item: Record<string, unknown>) {
  const exam = item.exam as { title?: unknown } | undefined;

  if (!url.pathname.startsWith("/questoes/") || typeof item.number !== "number") {
    return;
  }

  const source = typeof exam?.title === "string" ? exam.title : "";

  return [`Questão ${item.number}`, source].filter(Boolean).join(" · ");
}
