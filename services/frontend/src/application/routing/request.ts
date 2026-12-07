import { readerPath } from "~/features/notebook/worker/policy";
import { problemTitle, sectionLink } from "~/ui";

export interface Snapshot {
  url: string;
  title: string;
  status: number;
  data: unknown;
  landing?: boolean;
  student?: { restricted: boolean; id?: string; editorial: boolean };
}

const titles: Record<string, string> = {
  aulas: "Biblioteca de aulas",
  busca: "Busca no acervo",
  questoes: "Banco de questões",
  provas: "Arquivo de provas",
  redacoes: "Oficina de redação",
  caderno: "Meu caderno",
  sincronizar: "Sincronizar aparelhos",
  admin: "Administração do Atlas",
  treinos: "Treinos guiados",
  simulados: "Simulados",
  offline: "Estudar sem internet",
};

const specific: Record<string, string> = {
  "/entrar": "Entrar no Atlas",
  "/cadastro": "Criar conta de estudante",
  "/conta": "Minha conta",
  "/verificar-email": "Verificar e-mail",
  "/caderno/erros": "Caderno de erros",
  "/caderno/revisao": "Revisão espaçada",
  "/caderno/sem-rede": "Estudar sem rede",
  [readerPath]: "Leitura sem rede",
  "/redacoes/modelos": "Modelos de redação",
  "/redacoes/repertorios": "Repertórios de redação",
  "/treinos/estrategias": "Estratégias de prova",
};

export function pageTitle(url: URL, status: number, data?: unknown) {
  if (status >= 400) {
    return `${problemTitle(status, !!sectionLink(url.pathname))} · Atlas de Estudos`;
  }

  if (url.pathname === "/" && status === 200) {
    return "Atlas de Estudos · Aulas, questões e provas de vestibular";
  }

  const segment = url.pathname.split("/")[1] ?? "";
  const fallback = segment.charAt(0).toUpperCase() + segment.slice(1);
  const item =
    data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  const keys = ["lesson", "course", "track", "essay", "model", "exam"];
  const entity = keys
    .map((key) => item[key] as { title?: string } | undefined)
    .find((row) => typeof row?.title === "string" && row.title);
  const title =
    questionTitle(url, item) ||
    entity?.title ||
    specific[url.pathname] ||
    titles[segment] ||
    fallback;

  return `${title} · Atlas de Estudos`;
}

function questionTitle(url: URL, item: Record<string, unknown>) {
  const exam = item.exam as { title?: unknown } | undefined;

  if (!url.pathname.startsWith("/questoes/") || typeof item.number !== "number") {
    return;
  }

  const source = typeof exam?.title === "string" ? exam.title : "";

  return [`Questão ${item.number}`, source].filter(Boolean).join(" · ");
}
