import { Icon, PanelSummary } from "~/ui/elements";

type Props = {
  linked: boolean;
  checking: boolean;
  last?: string;
  busy: boolean;
  synchronize: () => void;
};

export function Status({ linked, checking, last, busy, synchronize }: Props) {
  const state = linked
    ? "Sincronizado"
    : checking
      ? "Verificando o vínculo…"
      : "Sincronização desativada";

  return (
    <div className="nb-status" data-linked={linked || undefined} aria-busy={busy}>
      <span className="led" aria-hidden="true" />
      <div className="nb-status-copy">
        <h3>{linked ? "Caderno conectado" : "Caderno neste aparelho"}</h3>
        <p className="nb-meta">
          <span role="status">{state}</span>
          {last && (
            <span>
              Última sincronização{" "}
              <time dateTime={last}>{new Date(last).toLocaleString("pt-BR")}</time>
            </span>
          )}
        </p>
      </div>
      {linked && (
        <button
          type="button"
          className="button primary"
          disabled={busy}
          onClick={synchronize}
        >
          <Icon name="refresh" size={16} />
          Sincronizar agora
        </button>
      )}
    </div>
  );
}

export function Protection() {
  return (
    <details className="disclosure nb-side nb-faq">
      <PanelSummary>
        <Icon name="help" size={16} />
        Como a sincronização protege meu caderno?
        <Icon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <div className="nb-side-body">
          <p>
            Seu navegador cifra o conteúdo antes do envio. A frase permite conectar
            outro aparelho ao mesmo cofre. Guarde-a em um lugar privado.
          </p>
          <p>
            As chaves são geradas a partir da frase neste aparelho, e a frase não é
            enviada ao servidor.
          </p>
        </div>
      </div>
    </details>
  );
}
