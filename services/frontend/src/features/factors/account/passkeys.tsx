import type { Selection } from "~/features/factors/setup";
import { Icon } from "~/ui/elements";
import { SettingRow } from "~/ui/settings";

import type { Methods } from "./registry";

interface PasskeysProps {
  records: Methods["passkeys"];
  last: boolean;
  select: (value: Selection) => void;
}

let date: Intl.DateTimeFormat | undefined;

export function Passkeys({ records, last, select }: PasskeysProps) {
  return (
    <>
      <SettingRow
        id="factors-passkeys"
        title="Chaves de acesso"
        description="Use biometria, o PIN do aparelho ou uma chave de segurança."
      >
        <button
          type="button"
          className="button"
          onClick={() => select({ method: "passkey" })}
        >
          <Icon name="plus" size={16} />
          Cadastrar chave de acesso
        </button>
      </SettingRow>
      {records.length > 0 && (
        <ul className="account-passkeys" aria-label="Chaves de acesso cadastradas">
          {records.map((key) => (
            <li key={key.id}>
              <Icon name="key" size={16} />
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
    </>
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
