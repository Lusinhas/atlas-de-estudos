import { useEffect, useRef, useState } from "react";
import { Frame } from "~/features/notebook/layout";
import { Confirm, useTask } from "~/features/notebook/shared";
import { eraseNotebook } from "~/features/sync/control";
import { scheduleSync, startSync } from "~/features/sync/live";
import { SyncSummary } from "~/features/sync/status";
import { Icon, Toast } from "~/ui/elements";
import { SettingRow, SettingsSection } from "~/ui/settings";

export function Device() {
  useEffect(() => startSync(), []);

  return (
    <Frame path="/caderno/sincronizacao">
      <SettingsSection
        id="sincronizacao"
        title="Estado"
        description="O caderno fica na sua conta e numa cópia neste navegador."
      >
        <SettingRow id="estado" title="Este navegador" description={<SyncSummary />}>
          <button type="button" className="button" onClick={() => scheduleSync(0)}>
            <Icon name="sync" size={16} />
            Sincronizar agora
          </button>
        </SettingRow>
      </SettingsSection>
      <Erase />
    </Frame>
  );
}

function Erase() {
  const [asking, setAsking] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const task = useTask();

  return (
    <SettingsSection id="apagar" title="Dados do caderno">
      <SettingRow
        id="apagar-caderno"
        title="Apagar todos os dados do caderno"
        tone="danger"
        description="Apaga as anotações, as respostas, as revisões e os rascunhos da sua conta em todos os aparelhos. Não dá para desfazer."
      >
        <button
          ref={trigger}
          type="button"
          className="button danger"
          onClick={() => setAsking(true)}
        >
          <Icon name="trash" size={16} />
          Apagar meu caderno
        </button>
      </SettingRow>
      {asking && (
        <Confirm
          title="Apagar todo o caderno?"
          description="Tudo o que o caderno guarda sai da sua conta e deste aparelho."
          action="Apagar meu caderno"
          busy={task.busy}
          error={task.notice.tone === "error" ? task.notice.message : ""}
          fallbackFocus={trigger}
          dismiss={() => setAsking(false)}
          confirm={async () => {
            let done = false;
            await task.run(async () => {
              await eraseNotebook();
              done = true;
            }, "Caderno apagado.");
            return done;
          }}
        />
      )}
      <Toast {...task.notice} />
    </SettingsSection>
  );
}
