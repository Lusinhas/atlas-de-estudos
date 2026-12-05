import { useState } from "react";
import type { Profile } from "~/features/notebook/local/database";
import { DeviceCard } from "~/features/notebook/screens/shared/device";
import type { RemoteState } from "~/features/notebook/vault";
import { remove } from "~/features/notebook/vault/account/manage";

type Execute = (operation: () => Promise<void>, message: string) => void;

export function Manage({
  local,
  remote,
  execute,
  busy,
}: {
  local: Profile;
  remote?: RemoteState;
  execute: Execute;
  busy: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");

  return (
    <>
      <div className="nb-columns">
        {(remote?.devices ?? [local.device]).map((device) => (
          <DeviceCard
            device={device}
            local={local}
            busy={busy}
            execute={execute}
            onRemove={() => setConfirm(device.id)}
            key={device.id}
          />
        ))}
      </div>
      <button type="button" className="button" onClick={() => setOpen(!open)}>
        {open ? "Ocultar frase de sincronização" : "Mostrar frase de sincronização"}
      </button>
      {open && <p className="nb-phrase">{local.vault?.phrase}</p>}
      <details className="nb-fold">
        <summary>Gerenciar vínculo e cofre</summary>
        <div className="actions">
          <button type="button" className="button" onClick={() => setConfirm("local")}>
            Desconectar neste navegador
          </button>
          <button type="button" className="button" onClick={() => setConfirm("delete")}>
            Excluir cofre de sincronização
          </button>
        </div>
      </details>
      {confirm && (
        <div className="panel">
          <p>
            {confirm === "delete"
              ? "Excluir os registros cifrados e os aparelhos no servidor?"
              : confirm === "local"
                ? "Desconectar o caderno deste navegador?"
                : "Remover o vínculo deste aparelho?"}
          </p>
          <div className="actions">
            <button type="button" className="button" onClick={() => setConfirm("")}>
              Cancelar
            </button>
            <button
              type="button"
              className="button primary"
              disabled={busy}
              onClick={() =>
                execute(async () => {
                  await remove(local, confirm);
                  setConfirm("");
                }, "Vínculo atualizado.")
              }
            >
              Confirmar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
