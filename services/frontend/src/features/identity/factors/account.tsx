import { useState } from "react";
import type { Method } from "./enrollment";
import { Enrollment, type Selection } from "./enrollment";
import { Registered, useRegistry } from "./registry";

export function AccountFactors({
  methods,
  onChange,
}: {
  methods: readonly Method[];
  onChange: () => void;
}) {
  const { records, error, refresh } = useRegistry();
  const [selection, select] = useState<Selection | null>(null);

  function complete() {
    select(null);
    refresh();
    onChange();
  }

  return (
    <section className="panel" aria-labelledby="account-factors">
      <h2 id="account-factors">Verificação em duas etapas</h2>
      {records && <Registered records={records} select={select} />}
      {error && (
        <p role="alert">
          Não foi possível carregar os métodos cadastrados.{" "}
          <button type="button" className="button" onClick={() => refresh()}>
            Tentar novamente
          </button>
        </p>
      )}
      {records && !records.totp && !records.passkeys.length && (
        <p>Você ainda não cadastrou um segundo método de acesso.</p>
      )}
      <div className="actions">
        <button
          type="button"
          className="button"
          onClick={() => select({ method: "passkey" })}
        >
          Cadastrar passkey
        </button>
        {!(records?.totp ?? methods.includes("totp")) && (
          <button
            type="button"
            className="button"
            onClick={() => select({ method: "totp" })}
          >
            Configurar aplicativo autenticador
          </button>
        )}
      </div>
      {selection && (
        <Enrollment
          selection={selection}
          close={() => select(null)}
          complete={complete}
        />
      )}
    </section>
  );
}
