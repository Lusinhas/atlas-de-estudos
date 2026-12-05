import { Page } from "../../../../ui/styles";
import { Connected } from "./connected";
import { ConnectForms } from "./forms";
import { useSync } from "./state";

export function Sync() {
  const { profile, vault, busy, notice, attach, transmit, detach } = useSync();

  return (
    <Page
      title="Sincronizar aparelhos"
      description="Leve suas anotações e seu progresso para outro navegador."
      back={{ href: "/caderno", label: "Meu caderno" }}
    >
      <div className="atlas-section-line">
        <h2>{profile ? "Aparelhos conectados" : "Conectar seu caderno"}</h2>
        {profile === null && <p>Caderno neste aparelho · Sincronização desativada</p>}
      </div>
      {profile === undefined && (
        <p role="status">Conferindo o caderno neste aparelho…</p>
      )}
      {profile === null && <ConnectForms busy={busy} connect={attach} />}
      {profile && (
        <Connected
          profile={profile}
          vault={vault}
          busy={busy}
          sync={transmit}
          disconnect={detach}
        />
      )}
      {notice && <p role={notice.error ? "alert" : "status"}>{notice.text}</p>}
      <details className="panel atlas-sync-help">
        <summary>Como a sincronização protege meu caderno?</summary>
        <p>
          Seu navegador cifra o conteúdo com uma chave da frase. A API guarda os
          registros cifrados e os dados necessários para reunir as alterações entre
          aparelhos.
        </p>
      </details>
    </Page>
  );
}
