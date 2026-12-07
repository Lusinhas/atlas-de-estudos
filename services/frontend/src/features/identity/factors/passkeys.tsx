import type { Selection } from "~/features/identity/setup";
import { Icon } from "~/ui/elements";

import type { Methods } from "./registry";

interface PasskeysProps {
  records: Methods["passkeys"];
  last: boolean;
  select: (value: Selection) => void;
}

let date: Intl.DateTimeFormat | undefined;

export function Passkeys({ records, last, select }: PasskeysProps) {
  return (
    <li className="account-method">
      <span className="identity-glyph">
        <Icon name="key" size={16} />
      </span>
      <div className="account-method-copy">
        <h3>Passkeys</h3>
        <p>Use biometria, PIN do dispositivo ou uma chave de segurança.</p>
      </div>
      <button
        type="button"
        className="button small"
        onClick={() => select({ method: "passkey" })}
      >
        Cadastrar passkey
      </button>
      {records.length > 0 && (
        <ul className="account-passkeys" aria-label="Passkeys cadastradas">
          {records.map((key) => (
            <li key={key.id}>
              <span className="account-passkey">
                <strong>{key.label}</strong>
                <Created seconds={key.createdAt} />
              </span>
              <button
                type="button"
                className="button danger small"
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
    </li>
  );
}

function Created({ seconds }: { seconds: number }) {
  const moment = new Date(Number(seconds) * 1000);

  return Number.isFinite(moment.getTime()) ? (
    <small>Cadastrada em {formatDate(moment)}</small>
  ) : null;
}

function formatDate(moment: Date) {
  date ??= new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" });

  return date.format(moment);
}
