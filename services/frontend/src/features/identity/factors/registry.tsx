import { useCallback, useEffect, useRef, useState } from "react";
import { read } from "~/features/identity/session";
import type { Selection } from "~/features/identity/setup";
import { SettingRow } from "~/ui/settings";

import { Passkeys } from "./passkeys";

export interface Methods {
  totp: boolean;
  passkeys: { id: string; label: string; createdAt: number }[];
}

export function useRegistry() {
  const serial = useRef(0);
  const [records, setRecords] = useState<Methods | null>(null);
  const [error, setError] = useState(false);
  const refresh = useCallback(async () => {
    const request = ++serial.current;
    setError(false);

    try {
      const value = await read<Methods>("mfa");
      if (request === serial.current) {
        setRecords(value);
      }
    } catch {
      if (request === serial.current) {
        setError(true);
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
    return () => {
      serial.current++;
    };
  }, [refresh]);

  return { records, error, refresh };
}

export function Registered({
  records,
  select,
}: {
  records: Methods;
  select: (value: Selection) => void;
}) {
  const last = records.passkeys.length + Number(records.totp) === 1;
  const totp = records.totp ? { label: "aplicativo autenticador", last } : undefined;

  return (
    <div className="setting-group arrive">
      <SettingRow
        id="factors-aplicativo-autenticador"
        title="Aplicativo autenticador"
        description={
          records.totp
            ? "Ativo. Use o código atual do aplicativo depois da senha."
            : "Gere códigos de acesso de seis dígitos no seu aplicativo."
        }
      >
        <button
          type="button"
          className={records.totp ? "button danger" : "button"}
          onClick={() => select({ method: "totp", remove: totp })}
        >
          {records.totp
            ? "Remover aplicativo autenticador"
            : "Configurar aplicativo autenticador"}
        </button>
      </SettingRow>
      <Passkeys records={records.passkeys} last={last} select={select} />
    </div>
  );
}

export function Pending() {
  return (
    <div className="account-pending">
      <span className="skeleton" />
      <span className="skeleton" />
      <p className="visually-hidden" role="status">
        Carregando métodos de segurança…
      </p>
    </div>
  );
}
