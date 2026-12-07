import { useRef, useState } from "react";
import type { Factor } from "~/features/identity/session";
import { Enrollment, type Selection } from "~/features/identity/setup";
import { Icon } from "~/ui/elements";

import { Pending, Registered, useRegistry } from "./registry";

interface FactorsProps {
  methods: readonly Factor[];
  onChange: () => void;
}

export function AccountFactors({ methods, onChange }: FactorsProps) {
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
    <section className="account-section" aria-labelledby="account-factors">
      <header className="section-head">
        <div className="account-heading">
          <h2 id="account-factors" ref={heading} tabIndex={-1}>
            Verificação em duas etapas
          </h2>
          <p>Proteja a conta com um método adicional depois da senha.</p>
        </div>
        <span className={enabled ? "tag success" : "tag"}>
          <span className="account-led" aria-hidden="true" />
          {enabled ? "Ativada" : "Desativada"}
        </span>
      </header>
      {records && !enabled && (
        <p className="notice">
          <Icon name="shield" size={16} />
          Você ainda não cadastrou um segundo método de acesso.
        </p>
      )}
      {records && <Registered records={records} select={select} />}
      {!records && !error && <Pending />}
      {error && (
        <div className="notice danger account-error" role="alert">
          <p>Não foi possível carregar os métodos cadastrados.</p>
          <button type="button" className="button small" onClick={() => refresh()}>
            Tentar novamente
          </button>
        </div>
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
