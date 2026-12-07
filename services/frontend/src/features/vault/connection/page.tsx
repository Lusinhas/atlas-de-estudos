import { useEffect, useRef } from "react";
import { Notice } from "~/features/notebook/shared";
import { restoreLink, synchronize } from "~/features/vault";
import { Manage } from "~/features/vault/devices";
import { Icon, Toast } from "~/ui/elements";
import { ConnectForm } from "./forms";
import { useSync } from "./state";
import { Protection, Status } from "./status";

export function Sync() {
  const { local, remote, previous, task, linked, act, submit } = useSync();
  const heading = useLinkHeading(linked, local.value !== undefined);

  return (
    <>
      <section className="nb-sync" aria-labelledby="nb-sync-title">
        <div className="section-head">
          <h2 id="nb-sync-title" ref={heading} tabIndex={-1}>
            {linked ? "Aparelhos conectados" : "Conectar seu caderno"}
          </h2>
        </div>
        <Status
          linked={linked}
          checking={!local.value && !local.error}
          last={linked ? local.value?.sync?.lastSyncAt : undefined}
          busy={task.busy}
          synchronize={() => act(synchronize, "Caderno sincronizado.")}
        />
        {linked && local.value ? (
          <Manage local={local.value} remote={remote} execute={act} busy={task.busy} />
        ) : (
          <>
            {previous && (
              <div className="notice nb-previous">
                <p>Este navegador guarda um vínculo anterior com um cofre.</p>
                <button
                  type="button"
                  className="button small"
                  disabled={task.busy}
                  onClick={() => act(restoreLink, "Vínculo restaurado.")}
                >
                  <Icon name="refresh" size={16} />
                  Restaurar vínculo anterior
                </button>
              </div>
            )}
            <div className="nb-columns nb-connect">
              <ConnectForm busy={task.busy} submit={submit} />
              <ConnectForm recover busy={task.busy} submit={submit} />
            </div>
          </>
        )}
        <Notice text={local.error} />
        <Toast {...task.notice} />
      </section>
      <Protection />
    </>
  );
}

function useLinkHeading(linked: boolean, loaded: boolean) {
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef<boolean>(undefined);

  useEffect(() => {
    if (!loaded) {
      return;
    }

    const changed = shown.current !== undefined && shown.current !== linked;
    shown.current = linked;

    if (changed && document.activeElement === document.body) {
      heading.current?.focus();
    }
  }, [linked, loaded]);

  return heading;
}
