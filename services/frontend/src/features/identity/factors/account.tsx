import { ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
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
  const heading = useRef<HTMLHeadingElement>(null);
  const enabled = records
    ? records.totp || records.passkeys.length > 0
    : methods.length > 0;

  function complete() {
    select(null);
    void refresh().then(() => heading.current?.focus({ preventScroll: true }));
    onChange();
  }

  return (
    <section
      className="panel account-panel account-factors"
      aria-labelledby="account-factors"
    >
      <header className="account-section">
        <span className="account-glyph">
          <ShieldCheck aria-hidden="true" size={22} />
        </span>
        <div>
          <h2 id="account-factors" ref={heading} tabIndex={-1}>
            Verificação em duas etapas
          </h2>
          <p>Proteja a conta com um método adicional depois da senha.</p>
        </div>
        <span className="account-status" data-active={enabled}>
          {enabled ? "Ativada" : "Desativada"}
        </span>
      </header>
      {records && !enabled && (
        <p className="account-empty">
          Você ainda não cadastrou um segundo método de acesso.
        </p>
      )}
      {records && <Registered records={records} select={select} />}
      {!records && !error && <p role="status">Carregando métodos de segurança…</p>}
      {error && (
        <p role="alert">
          Não foi possível carregar os métodos cadastrados.{" "}
          <button type="button" className="button" onClick={() => refresh()}>
            Tentar novamente
          </button>
        </p>
      )}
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
