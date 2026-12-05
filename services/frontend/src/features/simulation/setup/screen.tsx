import { Button, Section } from "../../../ui/styles";
import type { Options } from "../data";
import { useCatalog } from "./catalog";
import { Fields } from "./fields";

export function Setup({
  busy,
  problem,
  start,
}: {
  busy: boolean;
  problem: string;
  start: (options: Options) => void;
}) {
  const { data, failed, retry } = useCatalog();

  if (!data) {
    return (
      <Section title="Configurar simulado">
        <p role="status">
          {failed ? "Não foi possível carregar o acervo." : "Carregando o acervo…"}
        </p>
        {failed && (
          <Button variant="secondary" onClick={retry}>
            Tentar novamente
          </Button>
        )}
      </Section>
    );
  }

  return (
    <Section title="Configurar simulado">
      <form
        className="panel atlas-sim-setup"
        onSubmit={(event) => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);

          start({
            board: String(values.get("banca") ?? ""),
            subject: String(values.get("disciplina") ?? ""),
            minutes: Number(values.get("duracao")),
            count: Number(values.get("quantidade")),
          });
        }}
      >
        <Fields data={data} />
        <Button type="submit" disabled={busy}>
          {busy ? "Preparando simulado…" : "Iniciar simulado"}
        </Button>
      </form>
      {problem && (
        <p className="notice" role="status">
          {problem}
        </p>
      )}
    </Section>
  );
}
