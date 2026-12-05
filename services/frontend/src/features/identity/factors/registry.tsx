import { useCallback, useEffect, useRef, useState } from "react";
import { read } from "~/features/identity/session";
import type { Selection } from "./enrollment";

interface Methods {
  totp: boolean;
  passkeys: { id: string; label: string; createdAt: string }[];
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

  return (
    <ul>
      {records.totp && (
        <li>
          Aplicativo autenticador{" "}
          <button
            type="button"
            className="button"
            onClick={() =>
              select({
                method: "totp",
                remove: { label: "aplicativo autenticador", last },
              })
            }
          >
            Remover aplicativo autenticador
          </button>
        </li>
      )}
      {records.passkeys.map((key) => (
        <li key={key.id}>
          Passkey · {key.label}{" "}
          <button
            type="button"
            className="button"
            onClick={() =>
              select({
                method: "passkey",
                remove: { label: key.label, id: key.id, last },
              })
            }
          >
            Remover {key.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
