import { useEffect, useRef } from "react";
import { Layout } from "~/features/notebook/layout";
import { Notice } from "~/features/notebook/shared";
import { restoreLink, synchronize } from "~/features/vault";
import { Manage } from "~/features/vault/devices";
import { Connect } from "~/features/vault/pairing";
import { Toast } from "~/ui/elements";
import { useSync } from "./state";
import { Protection, Status } from "./status";

export function Sync() {
  const { local, remote, previous, task, linked, act, submit } = useSync();
  const heading = useLinkHeading(linked, local.value !== undefined);
  const status = (
    <Status
      linked={linked}
      checking={!local.value && !local.error}
      last={linked ? local.value?.sync?.lastSyncAt : undefined}
      busy={task.busy}
      synchronize={() => act(synchronize, "Caderno sincronizado.")}
    />
  );

  return (
    <Layout path="/sincronizar" rail={<Protection />}>
      {linked && local.value ? (
        <Manage
          heading={heading}
          status={status}
          local={local.value}
          remote={remote}
          execute={act}
          busy={task.busy}
        />
      ) : (
        <Connect
          heading={heading}
          status={status}
          previous={previous}
          busy={task.busy}
          submit={submit}
          restore={() => act(restoreLink, "Vínculo restaurado.")}
        />
      )}
      <Notice text={local.error} />
      <Toast {...task.notice} />
    </Layout>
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
