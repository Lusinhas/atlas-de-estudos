import type { Status } from "~/features/notebook/sync";

export interface Shown {
  icon: string;
  label: string;
  attention: boolean;
}

const offline = "Sem conexão — as mudanças serão enviadas depois";

const connecting: Shown = {
  icon: "sync",
  label: "Conectando ao caderno da sua conta",
  attention: false,
};

const troubles: Partial<Record<Status["phase"], string>> = {
  expired: "Entre de novo para sincronizar",
  full: "Caderno cheio — remova registros para sincronizar",
  failed: "Sincronização pendente",
  large: "Um registro passa de 64 KiB e ficou fora da sincronização — encurte o texto",
};

export function describe(status: Status): Shown {
  const trouble = troubles[status.phase];

  if (trouble) {
    return { icon: "alert", label: trouble, attention: true };
  }

  if (status.phase === "offline") {
    return { icon: "offline", label: offline, attention: true };
  }

  if (status.notice) {
    return { icon: "alert", label: status.notice, attention: true };
  }

  if (status.live) {
    return { icon: "success", label: "Sincronizado em tempo real", attention: false };
  }

  if (status.slow) {
    return { icon: "sync", label: "Sincronizando…", attention: true };
  }

  return settled(status);
}

function settled({ phase, lastSyncAt }: Status): Shown {
  if (phase !== "synced" && !lastSyncAt) {
    return connecting;
  }

  const label = `Sincronizado com sua conta${time(lastSyncAt)}`;

  return { icon: "success", label, attention: false };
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
