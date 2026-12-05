import { useState } from "react";
import type { Device, Profile } from "~/features/notebook/local/database";
import { rename } from "~/features/notebook/vault/account/manage";

type Props = {
  device: Device;
  local: Profile;
  busy: boolean;
  onRemove: () => void;
  execute: (op: () => Promise<void>, message: string) => void;
};

export function DeviceCard({ device, local, busy, onRemove, execute }: Props) {
  const [name, setName] = useState(device.name);
  const current = local.device.id === device.id;

  return (
    <section className="panel">
      <h3>{device.name}</h3>
      <p>{current ? "Este aparelho" : device.platform}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          execute(() => rename(local, device, name), "Nome atualizado.");
        }}
      >
        <label>
          Nome do aparelho
          <input
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <div className="actions">
          <button type="submit" className="button" disabled={busy}>
            Salvar nome
          </button>
          {!current && (
            <button type="button" className="button" onClick={onRemove}>
              Remover aparelho
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
