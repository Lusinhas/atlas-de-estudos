import { useState } from "react";
import { Button } from "../../../../ui/styles";
import type { Profile } from "../../state";
import type { Vault } from "../transport";

type Props = {
  profile: Profile;
  vault?: Vault;
  busy: boolean;
  sync: () => Promise<void>;
  disconnect: () => Promise<void>;
};

export function Connected({ profile, vault, busy, sync, disconnect }: Props) {
  const [showPhrase, setShowPhrase] = useState(false);
  const [confirm, setConfirm] = useState(false);

  return (
    <div className="panel atlas-connected">
      <h3>Caderno conectado</h3>
      {profile.lastSyncAt && (
        <p>Última sincronização neste navegador: {date(profile.lastSyncAt)}.</p>
      )}
      {vault?.devices.length ? (
        <ul>
          {vault.devices.map((device) => (
            <li key={device.id}>
              {device.name}
              {device.id === profile.device.id && " (este aparelho)"}
            </li>
          ))}
        </ul>
      ) : (
        <p>{profile.device.name} (este aparelho)</p>
      )}
      <div className="actions">
        <Button type="button" disabled={busy} onClick={() => void sync()}>
          Sincronizar agora
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => setShowPhrase((value) => !value)}
        >
          {showPhrase
            ? "Ocultar frase de sincronização"
            : "Mostrar frase de sincronização"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={busy}
          onClick={() => setConfirm((value) => !value)}
        >
          Desconectar neste navegador
        </Button>
      </div>
      {showPhrase && (
        <div className="atlas-sync-secret">
          <label className="field">
            Frase de sincronização
            <textarea value={profile.phrase} readOnly spellCheck={false} rows={3} />
          </label>
          <p>
            Guarde esta frase em local seguro. Ela permite acessar os registros deste
            cofre.
          </p>
        </div>
      )}
      {confirm && (
        <fieldset>
          <legend>Confirmar desconexão</legend>
          <p>
            Guarde sua frase antes de sair. Precisará dela para reabrir este cofre. Os
            registros não serão apagados.
          </p>
          <div className="actions">
            <Button type="button" disabled={busy} onClick={() => void disconnect()}>
              Confirmar desconexão
            </Button>
            <Button type="button" variant="secondary" onClick={() => setConfirm(false)}>
              Continuar conectado
            </Button>
          </div>
        </fieldset>
      )}
    </div>
  );
}

function date(value: string) {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed)
    ? new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(parsed)
    : value;
}
