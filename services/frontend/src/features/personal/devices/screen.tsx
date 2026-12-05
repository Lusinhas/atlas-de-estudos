import { useOperation } from "@/application/data/controls";
import { useVault } from "@/application/data/notebook";
import { Disclosure, OperationNotice, Page } from "@/ui";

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
