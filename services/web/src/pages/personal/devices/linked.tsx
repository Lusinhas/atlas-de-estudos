import { type ReactNode, useState } from "react";

import { Button, ConfirmAction, Disclosure, Section } from "@/ui";
import { Members } from "../members";
import type { Operation, Vault } from "./screen";
import { Secret } from "./secret";

interface LinkedProps {
  vault: Vault;
  operation: Operation;
  status: ReactNode;
}

export function Linked({ vault, operation, status }: LinkedProps) {
  const [phrase, setPhrase] = useState("");

  function leave(permanent: boolean) {
    return operation.run(async () => {
      await (permanent ? vault.destroy() : vault.disconnect());
      setPhrase("");
    });
  }

  return (
    <>
      <Section title="Aparelhos conectados" action={status}>
        <div className="grid">
          <Members vault={vault} operation={operation} />
        </div>
      </Section>
      <div className="actions">
        <Button
          disabled={operation.busy}
          onClick={() =>
            operation.run(async () => {
              setPhrase(await vault.phrase());
            })
          }
        >
          Mostrar frase de sincronização
        </Button>
      </div>
      {phrase && <Secret phrase={phrase} hide={() => setPhrase("")} />}
      <Disclosure title="Gerenciar vínculo e cofre">
        <div className="actions">
          <ConfirmAction
            action="Desconectar este aparelho"
            title="Desconectar este navegador?"
            description="A sincronização deste aparelho será interrompida."
            disabled={operation.busy}
            onConfirm={() => leave(false)}
          />
          <ConfirmAction
            action="Excluir cofre remoto"
            title="Excluir o cofre deste caderno?"
            description="Os dados do cofre remoto serão excluídos e todos os aparelhos serão desconectados. A cópia deste navegador fica disponível em Cadernos neste navegador."
            disabled={operation.busy}
            onConfirm={() => leave(true)}
          />
        </div>
      </Disclosure>
    </>
  );
}
