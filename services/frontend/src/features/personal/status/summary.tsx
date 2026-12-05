import { Button, Icon } from "@/ui";
import type { Operation, Vault } from "../devices/screen";

export function VaultStatus({
  vault,
  operation,
}: {
  vault: Vault;
  operation: Operation;
}) {
  const connected = Boolean(vault.vaultId);

  return (
    <div className="vaultStatus">
      <div className="vaultLine">
        <Icon name={connected ? "sync" : "notebook"} size={17} />
        <h3>{connected ? "Caderno conectado" : "Caderno neste aparelho"}</h3>
        <span role="status">{vault.status}</span>
      </div>
      {vault.lastSyncAt && (
        <small>
          Última sincronização ·{" "}
          <time dateTime={vault.lastSyncAt}>
            {new Date(vault.lastSyncAt).toLocaleString("pt-BR")}
          </time>
        </small>
      )}
      {connected && (
        <Button
          className="compact"
          variant="light"
          disabled={operation.busy}
          onClick={() => operation.run(vault.sync, "Caderno sincronizado.")}
        >
          Sincronizar agora
        </Button>
      )}
    </div>
  );
}
