import { type Status, useSyncStatus } from "~/features/notebook/sync";

export function SyncStatus() {
  const status = useSyncStatus();
  const [tone, label] = describe(status);

  return (
    <span className="nb-sync" data-tone={tone}>
      <span className="led" aria-hidden="true" />
      {label}
    </span>
  );
}

export function describe({ phase, live, lastSyncAt }: Status): [string, string] {
  if (phase === "offline") {
    return ["offline", "Sem conexão — as mudanças serão enviadas depois"];
  }

  if (phase === "expired") {
    return ["offline", "Entre de novo para sincronizar"];
  }

  if (phase === "full") {
    return ["offline", "Caderno cheio — remova registros para sincronizar"];
  }

  if (live && phase !== "failed") {
    return ["live", "Sincronizado em tempo real"];
  }

  if (phase === "syncing" || phase === "waiting") {
    return ["busy", "Sincronizando…"];
  }

  if (phase === "failed") {
    return ["offline", "Sincronização pendente"];
  }

  return ["done", `Sincronizado com sua conta${time(lastSyncAt)}`];
}

function time(value?: string) {
  const date = value ? new Date(value) : null;

  if (!date || !Number.isFinite(date.getTime())) {
    return "";
  }

  const clock = date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return ` às ${clock}`;
}
