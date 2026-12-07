import { type RefObject, useRef, useState } from "react";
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
    <>
      <section className="board" aria-labelledby="account-factors">
        <Heading heading={heading} enabled={enabled} />
        <p className="board-row identity-lead">
          Proteja a conta com um método adicional depois da senha.
        </p>
        {records && !enabled && (
          <p className="row-note">
            <Icon name="shield" size={16} />
            Você ainda não cadastrou um segundo método de acesso.
          </p>
        )}
        {records && <Registered records={records} select={select} />}
        {!records && !error && <Pending />}
        {error && <Failure retry={() => refresh()} />}
      </section>
      {selection && (
        <Enrollment
          selection={selection}
          close={() => select(null)}
          complete={complete}
        />
      )}
    </>
  );
}

interface HeadingProps {
  heading: RefObject<HTMLHeadingElement | null>;
  enabled: boolean;
}

function Heading({ heading, enabled }: HeadingProps) {
  return (
    <header className="board-head">
      <h2 id="account-factors" ref={heading} tabIndex={-1}>
        Verificação em duas etapas
      </h2>
      <span className={enabled ? "tag success account-state" : "tag account-state"}>
        <span className="led" aria-hidden="true" />
        {enabled ? "Ativada" : "Desativada"}
      </span>
    </header>
  );
}

function Failure({ retry }: { retry: () => void }) {
  return (
    <div className="row-note danger account-error" role="alert">
      <Icon name="alert" size={16} />
      <p>Não foi possível carregar os métodos cadastrados.</p>
      <button type="button" className="button small" onClick={retry}>
        Tentar novamente
      </button>
    </div>
  );
}
