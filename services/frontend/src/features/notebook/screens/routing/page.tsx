import { Book } from "~/features/notebook/screens/book";
import type { Choice } from "~/features/notebook/screens/offline";
import { Offline, Reader } from "~/features/notebook/screens/offline";
import { Calendar, Errors } from "~/features/notebook/screens/review";
import { Sync } from "~/features/notebook/screens/sync";
import { readerPath } from "~/features/notebook/worker/policy";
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
  "/caderno/erros": ["Caderno de erros", ""],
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
    const response = await api("/api/offline");

    if (!response.ok) {
      throw new Error("Não foi possível consultar as aulas para baixar.");
    }

    return response.json();
  }

  return null;
}

export function Page({ url: input, data }: { url: string | URL; data: unknown }) {
  const url = new URL(input, "https://atlas.local");

  if (url.pathname === readerPath) {
    return <Reader id={url.searchParams.get("aula") ?? ""} />;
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
        <Offline choices={(data as { items?: Choice[] })?.items ?? []} />
      )}
    </div>
  );
}
