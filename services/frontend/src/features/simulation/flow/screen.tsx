import { Page } from "../../../ui/styles";
import { useOwner } from "../data";
import { Workspace } from "./workspace";

export function Simulation() {
  const { owner, failed } = useOwner();

  return (
    <Page
      title="Simulado por banca"
      description="Monte um caderno com questões do acervo e acompanhe seu tempo."
    >
      {failed && <p role="alert">Não foi possível verificar o caderno ativo.</p>}
      {!failed && owner === undefined && <p role="status">Carregando caderno…</p>}
      {owner !== undefined && <Workspace owner={owner} key={owner} />}
    </Page>
  );
}
