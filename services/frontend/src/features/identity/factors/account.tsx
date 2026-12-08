import { useState } from "react";
import type { Factor } from "~/features/identity/session";
import { ContentSection } from "~/features/identity/settings";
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
  const enabled = records
    ? records.totp || records.passkeys.length > 0
    : methods.length > 0;

  function complete() {
    select(null);
    void refresh().then(() =>
      document.getElementById("account-factors")?.focus({ preventScroll: true }),
    );
    onChange();
  }

  return (
    <>
      <ContentSection
        rows
        title="Verificação em duas etapas"
        headingId="account-factors"
        description="Proteja a conta com um método adicional depois da senha."
        aside={<State enabled={enabled} />}
      >
        {records && !enabled && (
          <p className="notice setting-notice">
            <Icon name="shield" size={16} />
            Você ainda não cadastrou um segundo método de acesso.
          </p>
        )}
        {records && <Registered records={records} select={select} />}
        {!records && !error && <Pending />}
        {error && <Failure retry={() => refresh()} />}
      </ContentSection>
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

function State({ enabled }: { enabled: boolean }) {
  return (
    <span
      key={enabled ? "on" : "off"}
      className="setting-value arrive"
      data-tone={enabled ? "success" : undefined}
    >
      <Icon name={enabled ? "success" : "dot"} size={16} />
      {enabled ? "Ativada" : "Desativada"}
    </span>
  );
}

function Failure({ retry }: { retry: () => void }) {
  return (
    <div className="notice danger setting-notice" role="alert">
      <Icon name="alert" size={16} />
      <p>Não foi possível carregar os métodos cadastrados.</p>
      <button type="button" className="button small" onClick={retry}>
        Tentar novamente
      </button>
    </div>
  );
}
