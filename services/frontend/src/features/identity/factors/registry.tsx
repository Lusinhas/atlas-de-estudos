import { KeyRound, Smartphone } from "lucide-react";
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
    <div className="account-methods">
      <div className="account-method">
        <Smartphone aria-hidden="true" size={19} />
        <div>
          <h3>Aplicativo autenticador</h3>
          <p>
            {records.totp ? "Configurado" : "Gere códigos de acesso no seu aplicativo."}
          </p>
        </div>
        <button
          type="button"
          className={records.totp ? "button account-remove" : "button"}
          onClick={() =>
            select({
              method: "totp",
              remove: records.totp
                ? { label: "aplicativo autenticador", last }
                : undefined,
            })
          }
        >
          {records.totp
            ? "Remover aplicativo autenticador"
            : "Configurar aplicativo autenticador"}
        </button>
      </div>
      <div className="account-method">
        <KeyRound aria-hidden="true" size={19} />
        <div>
          <h3>Passkeys</h3>
          <p>Use biometria, PIN do dispositivo ou uma chave de segurança.</p>
        </div>
        <button
          type="button"
          className="button"
          onClick={() => select({ method: "passkey" })}
        >
          Cadastrar passkey
        </button>
      </div>
      {records.passkeys.length > 0 && (
        <ul className="account-passkeys" aria-label="Passkeys cadastradas">
          {records.passkeys.map((key) => (
            <li key={key.id}>
              <strong>{key.label}</strong>
              <button
                type="button"
                className="button account-remove"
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
      )}
    </div>
  );
}
