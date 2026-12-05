import { Notice } from "~/features/notebook/screens/shared";
import { restoreLink, synchronize } from "~/features/notebook/vault";
import { Icon } from "~/ui/elements";
import { ConnectForm } from "./forms";
import { Manage } from "./manage";
import { useSync } from "./state";

export function Sync() {
  const { local, remote, previous, task, linked, act, submit } = useSync();
  return (
    <>
      <section>
        <div className="nb-section">
          <h2>{linked ? "Aparelhos conectados" : "Conectar seu caderno"}</h2>
          <div className="nb-state">
            <h3>
              <Icon name="notebook" size={16} />
              {linked ? "Caderno conectado" : "Caderno neste aparelho"}
            </h3>
            <span role="status">
              {linked ? "Sincronizado" : "Sincronização desativada"}
            </span>
          </div>
        </div>
        {linked && local.value ? (
          <div className="nb-spaced">
            {local.value.sync?.lastSyncAt && (
              <p>
                Última sincronização ·{" "}
                {new Date(local.value.sync.lastSyncAt).toLocaleString("pt-BR")}
              </p>
            )}
            <button
              type="button"
              className="button primary"
              disabled={task.busy}
              onClick={() => act(synchronize, "Caderno sincronizado.")}
            >
              Sincronizar agora
            </button>
            <Manage
              local={local.value}
              remote={remote}
              execute={act}
              busy={task.busy}
            />
          </div>
        ) : (
          <>
            <div className="nb-columns">
              <ConnectForm busy={task.busy} submit={submit} />
              <ConnectForm recover busy={task.busy} submit={submit} />
            </div>
            {previous && (
              <button
                type="button"
                className="button"
                disabled={task.busy}
                onClick={() => act(restoreLink, "Vínculo restaurado.")}
              >
                Restaurar vínculo anterior
              </button>
            )}
          </>
        )}
        <Notice text={task.message || local.error} />
      </section>
      <details className="nb-fold">
        <summary>Como a sincronização protege meu caderno?</summary>
        <p>
          Seu navegador cifra os registros antes do envio. Guarde a frase em um lugar
          privado para recuperar o caderno em outro aparelho.
        </p>
      </details>
    </>
  );
}
