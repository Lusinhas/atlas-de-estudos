import { useState } from "react";
import type { Device, Profile } from "~/features/notebook/database";
import { rename } from "~/features/vault/account/manage";
import { AtlasIcon } from "~/ui/elements";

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
    <article className="panel nb-device" data-current={current || undefined}>
      <header className="nb-device-head">
        <span className="nb-device-icon" aria-hidden="true">
          <AtlasIcon name="devices" size={16} />
        </span>
        <div>
          <h3>{device.name}</h3>
          <p>{current ? "Este aparelho" : device.platform}</p>
        </div>
      </header>
      <form
        className="nb-rename"
        onSubmit={(e) => {
          e.preventDefault();
          execute(() => rename(local, device, name), "Nome atualizado.");
        }}
      >
        <label>
          <span className="label">Nome do aparelho</span>
          <input
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <div className="actions">
          <button type="submit" className="button small" disabled={busy}>
            <AtlasIcon name="save" size={16} />
            Salvar nome
          </button>
          {!current && (
            <button type="button" className="button small quiet" onClick={onRemove}>
              Remover aparelho
            </button>
          )}
        </div>
      </form>
    </article>
  );
}
