import { Band } from "~/features/home/landing";
import { AtlasIcon, ButtonLink } from "~/ui/elements";

const items = [
  ["edit", "Anotações de aula", "Suas ideias junto da leitura."],
  ["question", "Questões para rever", "Os exercícios que você marcou."],
  ["lock", "Sincronização privada", "Um cofre protegido por criptografia."],
];

export function Notebook() {
  return (
    <Band
      id="caderno-titulo"
      area="notebook"
      model="notebook"
      label="meu caderno"
      title="Leve seu caderno."
      heading="h2"
      tone="paper"
      labelled
    >
      <p className="band-text">
        Reúna respostas, anotações e rascunhos. Ao trocar de aparelho, leve seu
        progresso com a frase de sincronização.
      </p>
      <ul className="band-list">
        {items.map(([icon, name, text]) => (
          <li key={icon}>
            <span className="band-glyph">
              <AtlasIcon name={icon} size={16} />
            </span>
            <span>
              <strong>{name}</strong>
              <small>{text}</small>
            </span>
          </li>
        ))}
      </ul>
      <ButtonLink href="/caderno" primary press>
        Conhecer o caderno <AtlasIcon name="arrow" size={16} />
      </ButtonLink>
    </Band>
  );
}
