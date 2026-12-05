import { openLocalNotebook } from "@atlas/notebook";
import { useOperation } from "@/data/controls";
import { useVault } from "@/data/notebook";
import { Button, Disclosure, OperationNotice, Page, Panel, Section } from "@/ui";

import { FilterResults } from "@/ui/motion";
import { VaultStatus } from "../status";
import { Access } from "./access";
import { Linked } from "./linked";

export type Vault = ReturnType<typeof useVault>;
export type Operation = ReturnType<typeof useOperation>;

export default function Devices() {
  const vault = useVault();
  const operation = useOperation();

  const status = <VaultStatus vault={vault} operation={operation} />;

  return (
    <Page
      title="Sincronizar aparelhos"
      description="Leve suas anotações e seu progresso para outro navegador."
      back={["/caderno", "Meu caderno"]}
    >
      <FilterResults
        selection={vault.vaultId || "local"}
        className="deviceState"
        resizeOnInteraction
      >
        {vault.vaultId ? (
          <Linked
            key={vault.vaultId}
            vault={vault}
            operation={operation}
            status={status}
          />
        ) : (
          <Access vault={vault} operation={operation} status={status} />
        )}
      </FilterResults>
      {!vault.vaultId && <LocalCopies vault={vault} operation={operation} />}
      <OperationNotice message={operation.message} />

      <Disclosure title="Como a sincronização protege meu caderno?">
        <p>
          Seu navegador cifra o conteúdo antes do envio. A frase permite conectar outro
          aparelho ao mesmo cofre. Guarde-a em um lugar privado.
        </p>
      </Disclosure>
    </Page>
  );
}

function LocalCopies({ vault, operation }: { vault: Vault; operation: Operation }) {
  if (!vault.localNotebooks.length) {
    return null;
  }

  const format = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "medium",
  });

  return (
    <Section title="Cadernos neste navegador">
      <div className="grid">
        {vault.localNotebooks.map((copy) => {
          const title = copy.deletedAt
            ? `Cofre excluído em ${format.format(new Date(copy.deletedAt))}`
            : "Caderno offline";

          return (
            <Panel key={copy.id} className="stack">
              <h3>{title}</h3>
              {copy.active ? (
                <p>Caderno em uso</p>
              ) : (
                <Button
                  disabled={operation.busy}
                  onClick={() =>
                    operation.run(
                      () => openLocalNotebook(copy.id),
                      "Caderno local aberto.",
                    )
                  }
                >
                  Abrir caderno local
                </Button>
              )}
            </Panel>
          );
        })}
      </div>
    </Section>
  );
}
