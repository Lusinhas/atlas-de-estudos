import { ContentSection } from "~/features/identity/settings";
import { Icon } from "~/ui/elements";
import { SettingRow } from "~/ui/settings";

const themes = [
  ["light", "Claro", "light"],
  ["dark", "Escuro", "dark"],
  ["system", "Sistema", "system"],
] as const;

export function Appearance() {
  return (
    <>
      <ContentSection rows title="Tema">
        <SettingRow
          id="preferences-tema-da-interface"
          title="Tema da interface"
          description="Claro, escuro ou o mesmo tema do sistema. A escolha vale neste aparelho e nas outras abas abertas."
        >
          <div
            className="segmented setting-themes"
            role="radiogroup"
            aria-labelledby="preferences-tema-da-interface-titulo"
          >
            {themes.map(([value, label, icon]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="aparencia-pagina"
                  value={value}
                  data-theme-choice=""
                />
                <Icon name={icon} size={16} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </SettingRow>
      </ContentSection>
      <ContentSection rows title="Movimento">
        <SettingRow
          id="preferences-animacoes"
          title="Animações"
          description="Pausa as animações em laço e de carregamento neste aparelho. Com o movimento reduzido no sistema, elas já ficam paradas."
        >
          <button type="button" className="button setting-motion" data-motion-toggle="">
            <span className="motion-glyph" aria-hidden="true" />
            <span className="swap">
              <span className="motion-pause">Pausar animações</span>
              <span className="motion-resume">Retomar animações</span>
            </span>
          </button>
        </SettingRow>
      </ContentSection>
    </>
  );
}
