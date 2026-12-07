import { AtlasIcon, ButtonLink } from "~/ui/elements";

const items = [
  ["edit", "Anotações de aula", "Suas ideias junto da leitura."],
  ["question", "Questões para rever", "Os exercícios que você marcou."],
  ["lock", "Sincronização privada", "Um cofre protegido por criptografia."],
];

export function Notebook() {
  return (
    <section className="paper-band" aria-labelledby="caderno-titulo">
      <div className="wrap note-feature">
        <div className="note-intro">
          <span className="eyebrow signal">Meu caderno</span>
          <h2 id="caderno-titulo">Um caderno que acompanha você.</h2>
          <p>
            Reúna respostas, anotações e rascunhos. Ao trocar de aparelho, leve seu
            progresso com a frase de sincronização.
          </p>
          <ButtonLink href="/caderno" primary press>
            Conhecer o caderno <AtlasIcon name="arrow" size={16} />
          </ButtonLink>
        </div>
        <div className="note-sheet">
          <h3>No seu caderno</h3>
          <ul>
            {items.map(([icon, name, text]) => (
              <li key={icon}>
                <span className="note-glyph">
                  <AtlasIcon name={icon} size={16} />
                </span>
                <span>
                  <strong>{name}</strong>
                  <small>{text}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
