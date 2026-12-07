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

export function DeviceRow({ device, local, busy, onRemove, execute }: Props) {
  const [name, setName] = useState(device.name);
  const current = local.device.id === device.id;

  return (
    <li className="nb-device" data-current={current || undefined}>
      <span className="nb-mark" aria-hidden="true">
        <AtlasIcon name="devices" size={16} />
      </span>
      <div className="nb-device-copy">
        <h3>{device.name}</h3>
        <p className="nb-meta">{current ? "Este aparelho" : device.platform}</p>
      </div>
      <form
        className="nb-rename"
        onSubmit={(e) => {
          e.preventDefault();
          execute(() => rename(local, device, name), "Nome atualizado.");
        }}
      >
        <label className="nb-field">
          <span className="label">Nome do aparelho</span>
          <input
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button type="submit" className="button small" disabled={busy}>
          <AtlasIcon name="save" size={16} />
          Salvar nome
        </button>
        {!current && (
          <button type="button" className="button small quiet" onClick={onRemove}>
            Remover aparelho
          </button>
        )}
      </form>
    </li>
  );
}
