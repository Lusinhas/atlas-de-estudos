import { Availability, ContentSection } from "~/features/identity/settings";
import { useSite } from "~/ui/brand";
import { SettingRow } from "~/ui/settings";

interface RecoveryProps {
  available: boolean;
  totp: boolean;
}

export function Recovery({ available, totp }: RecoveryProps) {
  const { shortName } = useSite();

  return (
    <ContentSection
      rows
      title="Recuperação de senha"
      description="Como voltar a entrar se você esquecer a senha."
    >
      <SettingRow
        id="security-link-por-e-mail"
        title="Link por e-mail"
        description={explanation(available, totp, shortName)}
      >
        <span className="setting-value">
          <Availability on={available} />
          {available ? "Disponível" : "Indisponível"}
        </span>
      </SettingRow>
    </ContentSection>
  );
}

function explanation(available: boolean, totp: boolean, name: string) {
  if (!available) {
    return "A recuperação por e-mail não está disponível nesta instalação. Se precisar de ajuda, fale com a equipe responsável.";
  }

  const factor = totp
    ? ` Antes da troca, o ${name} pede um código atual do aplicativo autenticador.`
    : "";

  return `Na tela de entrada, escolha Esqueci minha senha e siga o link enviado ao seu e-mail. Ele vale por 15 minutos e funciona uma vez.${factor}`;
}
