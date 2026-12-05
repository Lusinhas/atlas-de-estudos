import {
  isRouteErrorResponse,
  useLocation,
  useRevalidator,
  useRouteError,
} from "react-router";

import { Button, Page } from "@/ui";
import { ActivityEntry, adaptedOriginal } from "../writing/activity/catalog";

export function Problem() {
  const error = useRouteError();
  const { pathname } = useLocation();
  const retry = useRevalidator();

  if (
    isRouteErrorResponse(error) &&
    error.status === 409 &&
    error.data?.code === "PENDING_TRANSCRIPTION"
  ) {
    const writing = pathname.startsWith("/redacoes/");

    return (
      <Page
        title="Transcrição em conferência"
        description={
          writing
            ? "A proposta e os materiais de apoio estão em conferência com a prova original."
            : "O enunciado e o material de apoio estão em conferência com a prova original."
        }
        action={
          <Button to={writing ? "/redacoes" : "/questoes"}>
            {writing ? "Voltar às propostas" : "Voltar ao banco de questões"}
          </Button>
        }
      >
        {adaptedOriginal(pathname) && <ActivityEntry />}
      </Page>
    );
  }

  const status = isRouteErrorResponse(error) ? error.status : undefined;
  const missing = status === 404;
  const unavailable = status === undefined || status >= 500;
  const title = missing
    ? "Conteúdo não encontrado"
    : unavailable
      ? "O acervo está indisponível"
      : "Não foi possível abrir a página";
  const description = missing
    ? "Confira o endereço ou encontre o conteúdo pela busca."
    : unavailable
      ? "Houve uma falha ao carregar a página. Você pode tentar novamente."
      : `O servidor não pôde atender à solicitação (HTTP ${status}).`;

  return (
    <Page
      title={title}
      description={description}
      action={
        <div className="actions">
          {unavailable && (
            <Button
              disabled={retry.state === "loading"}
              onClick={() => void retry.revalidate()}
            >
              {retry.state === "loading" ? "Tentando novamente…" : "Tentar novamente"}
            </Button>
          )}
          <Button to="/busca" variant={unavailable ? "light" : "primary"}>
            Buscar no Atlas
          </Button>
          <Button to="/" variant="light">
            Voltar ao início
          </Button>
        </div>
      }
    />
  );
}
