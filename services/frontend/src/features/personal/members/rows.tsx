import { ClientForm } from "@/application/data/browser";
import { Button, ConfirmAction, Panel } from "@/ui";

import type { Operation, Vault } from "../devices/screen";

export function Members({ vault, operation }: { vault: Vault; operation: Operation }) {
  return (
    <>
      {vault.devices.map((device) => (
        <Panel key={device.id}>
          <ClientForm
            className="stack"
            onSubmit={(event) => {
              event.preventDefault();
              const name = String(new FormData(event.currentTarget).get("name") ?? "");
              void operation.run(
                () => vault.rename(device.id, name),
                "Nome atualizado.",
              );
            }}
          >
            <h3>{device.name}</h3>
            <p>{device.id === vault.deviceId ? "Este aparelho" : device.platform}</p>
            <label className="field">
              Nome do aparelho
              <input name="name" defaultValue={device.name} required maxLength={80} />
            </label>
            <div className="actions">
              <Button type="submit" variant="light" disabled={operation.busy}>
                Salvar nome
              </Button>
              {device.id !== vault.deviceId && (
                <ConfirmAction
                  action="Remover aparelho"
                  title={`Remover “${device.name}”?`}
                  description="A sincronização desse aparelho será interrompida. A frase de sincronização permite conectá-lo novamente."
                  disabled={operation.busy}
                  onConfirm={() =>
                    operation.run(
                      () => vault.revoke(device.id),
                      "Aparelho removido da lista.",
                    )
                  }
                />
              )}
            </div>
          </ClientForm>
        </Panel>
      ))}
    </>
  );
}
