import { type FormEvent, type ReactNode, useRef } from "react";

import { ClientForm } from "@/application/data/browser";
import { Button, Panel, Section } from "@/ui";
import { LocalCopies, Reconnect } from "../members";
import type { Operation, Vault } from "./screen";

interface AccessProps {
  vault: Vault;
  operation: Operation;
  status: ReactNode;
}

export function Access({ vault, operation, status }: AccessProps) {
  const phrase = useRef<HTMLTextAreaElement>(null);

  const connect = (existing: boolean) => (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();

    void operation.run(
      async () => {
        if (existing) {
          await vault.join(phrase.current?.value.trim() ?? "", name);
          form.reset();
        } else {
          await vault.create(name);
        }
      },
      existing
        ? "Aparelho conectado."
        : "Cofre criado. Guarde sua frase de sincronização.",
    );
  };

  return (
    <Section title="Conectar seu caderno" action={status}>
      <div className="pair">
        {([false, true] as const).map((existing) => (
          <Panel key={String(existing)}>
            <ClientForm className="stack" onSubmit={connect(existing)}>
              <h3>
                {existing ? "Já tenho uma frase" : "Este é meu primeiro aparelho"}
              </h3>
              <label className="field">
                Nome deste aparelho
                <input
                  name="name"
                  required
                  maxLength={80}
                  defaultValue="Meu aparelho"
                />
              </label>
              {existing && (
                <label className="field">
                  Frase de sincronização
                  <textarea
                    ref={phrase}
                    rows={3}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    maxLength={120}
                  />
                </label>
              )}
              <div className="actions">
                <Button
                  type="submit"
                  disabled={operation.busy}
                  variant={existing ? "light" : "primary"}
                >
                  {existing ? "Conectar com a frase" : "Criar cofre de sincronização"}
                </Button>
              </div>
            </ClientForm>
          </Panel>
        ))}
      </div>
      <Reconnect operation={operation} />
      <LocalCopies copies={vault.localNotebooks} operation={operation} />
    </Section>
  );
}
