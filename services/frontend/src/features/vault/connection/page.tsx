import { Notice } from "~/features/notebook/shared";
import { restoreLink, synchronize } from "~/features/vault";
import { Manage } from "~/features/vault/devices";
import { AtlasIcon, Toast } from "~/ui/elements";
import { ConnectForm } from "./forms";
import { useSync } from "./state";

export function Sync() {
  const { local, remote, previous, task, linked, act, submit } = useSync();
  return (
    <>
      <section>
        <div className="nb-section">
          <h2>{linked ? "Aparelhos conectados" : "Conectar seu caderno"}</h2>
          <div className="nb-account">
            <div className="nb-state">
              {!linked && <AtlasIcon name="notebook" size={17} />}
              <h3>{linked ? "Caderno conectado" : "Caderno neste aparelho"}</h3>
              <span role="status">
                {linked ? "Sincronizado" : "Sincronização desativada"}
              </span>
            </div>
            {linked && local.value?.sync?.lastSyncAt && (
              <small>
                Última sincronização ·{" "}
                <time dateTime={local.value.sync.lastSyncAt}>
                  {new Date(local.value.sync.lastSyncAt).toLocaleString("pt-BR")}
                </time>
              </small>
            )}
            {linked && (
              <button
                type="button"
                className="button nb-now"
                disabled={task.busy}
                onClick={() => act(synchronize, "Caderno sincronizado.")}
              >
                Sincronizar agora
              </button>
            )}
          </div>
        </div>
        {linked && local.value ? (
          <Manage local={local.value} remote={remote} execute={act} busy={task.busy} />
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
        <Notice text={local.error} />
        <Toast {...task.notice} />
      </section>
      <details className="nb-fold disclosure" data-panel-colors>
        <summary>
          Como a sincronização protege meu caderno?
          <AtlasIcon name="down" size={16} />
        </summary>
        <div className="disclosure-content">
          <p>
            Seu navegador cifra o conteúdo antes do envio. A frase permite conectar
            outro aparelho ao mesmo cofre. Guarde-a em um lugar privado.
          </p>
        </div>
      </details>
    </>
  );
}
