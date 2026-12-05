import { Book } from "~/features/notebook/overview";
import { Calendar, Errors } from "~/features/notebook/review";
import { readerPath } from "~/features/notebook/worker/policy";
import { type Choice, Offline, readCatalog } from "~/features/offline/library";
import { Reader } from "~/features/offline/reader";
import { Sync } from "~/features/vault/connection";
import { PageHeader } from "~/ui/elements";

const pages = {
  "/caderno": [
    "Meu caderno",
    "Reúna suas anotações, respostas, rascunhos e leituras concluídas.",
    "notebook.png",
  ],
  "/sincronizar": [
    "Sincronizar aparelhos",
    "Leve suas anotações e seu progresso para outro navegador.",
    "sync.png",
  ],
  "/caderno/erros": [
    "Caderno de erros",
    "Retome as questões que você classificou e escolha o que praticar a seguir.",
    "notebook.png",
  ],
  "/caderno/revisao": [
    "Revisão espaçada",
    "Retome frações e porcentagens dois, sete e quatorze dias depois, com outras questões da mesma habilidade.",
  ],
  "/caderno/sem-rede": [
    "Estudar sem rede",
    "Leve uma aula, cinco questões e as resoluções para estudar sem conexão.",
  ],
};

export function matches(pathname: string) {
  return Object.hasOwn(pages, pathname) || pathname === readerPath;
}

export async function loadPage(
  url: URL,
  api: (path: string, init?: RequestInit) => Promise<Response>,
): Promise<unknown> {
  if (url.pathname === "/caderno/sem-rede") {
    return readCatalog(() => api("/api/offline"));
  }

  return null;
}

export function Page({ url: input, data }: { url: string | URL; data: unknown }) {
  const url = new URL(input, "https://atlas.local");

  if (data && typeof data === "object" && "offlineDisabled" in data) {
    return (
      <div className="wrap page notebook">
        <PageHeader title="Estudar sem rede" />
        <section className="panel">
          <p>A leitura sem rede está disponível apenas no acesso público sem conta.</p>
          <a href="/aulas">Abrir biblioteca de aulas</a>
        </section>
      </div>
    );
  }

  if (url.pathname === readerPath) {
    return <Reader key={url.search} id={url.searchParams.get("aula") ?? ""} />;
  }

  const [title, description, image] = pages[url.pathname as keyof typeof pages];

  return (
    <div className="wrap page notebook">
      <nav className="nb-breadcrumb" aria-label="Caminho da página">
        <a href="/">Início</a>
        <span aria-hidden="true">/</span>
        {url.pathname === "/caderno" ? (
          "Meu caderno"
        ) : (
          <a href="/caderno">Meu caderno</a>
        )}
      </nav>
      <PageHeader
        title={title}
        description={description}
        image={image ? `/art/sections/${image}` : undefined}
      />
      {url.pathname === "/caderno" && (
        <Book manual={url.searchParams.get("fila") === "revisao"} />
      )}
      {url.pathname === "/caderno/erros" && <Errors />}
      {url.pathname === "/caderno/revisao" && <Calendar />}
      {url.pathname === "/sincronizar" && <Sync />}
      {url.pathname === "/caderno/sem-rede" && (
        <Offline initial={(data as { items?: Choice[] | null })?.items ?? null} />
      )}
    </div>
  );
}
