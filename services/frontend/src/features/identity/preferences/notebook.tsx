import { useState } from "react";
import { ContentSection } from "~/features/identity/settings";
import { Icon, Toast } from "~/ui/elements";
import { SettingRow } from "~/ui/settings";
import { Erase } from "./erase";

export function Notebook() {
  const [notice, setNotice] = useState("");

  return (
    <>
      <ContentSection rows title="Seu caderno">
        <SettingRow
          id="preferences-meu-caderno"
          title="Meu caderno"
          description="As anotações, as revisões e o caderno de erros acompanham a sua conta em todos os aparelhos."
        >
          <a className="button" href="/caderno">
            <Icon name="notebook" size={16} />
            Abrir meu caderno
          </a>
        </SettingRow>
      </ContentSection>
      <ContentSection
        rows
        title="Apagar dados"
        description="Ações permanentes sobre o que está guardado na sua conta."
      >
        <SettingRow
          id="preferences-apagar-meu-caderno"
          tone="danger"
          title="Apagar todos os dados do caderno"
          description="Remove todas as anotações, os registros de estudo, as respostas e o progresso guardados na sua conta. Esta ação não pode ser desfeita."
        >
          <Erase erased={() => setNotice("Seu caderno foi apagado.")} />
        </SettingRow>
      </ContentSection>
      <Toast message={notice} tone="success" dismiss={() => setNotice("")} />
    </>
  );
}
