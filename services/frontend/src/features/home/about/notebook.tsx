import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { StudyObject } from "~/ui/sculpture";

const items = [
  ["edit", "Anotações de aula", "Suas ideias junto da leitura."],
  ["question", "Questões para rever", "Os exercícios que você marcou."],
  ["lock", "Sincronização privada", "Um cofre protegido por criptografia."],
];

export function Notebook() {
  return (
    <section className="note-feature" aria-labelledby="note-title">
      <div className="wrap note-grid">
        <div className="note-cover">
          <div className="note-intro">
            <h2 id="note-title">Um caderno que acompanha você.</h2>
            <p>
              Reúna respostas, anotações e rascunhos. Ao trocar de aparelho, leve seu
              progresso com a frase de sincronização.
            </p>
            <ButtonLink href="/caderno" press>
              Conhecer o caderno <AtlasIcon name="arrow" size={19} />
            </ButtonLink>
          </div>
          <div className="note-visual">
            <StudyObject kind="notebook" />
          </div>
        </div>
        <div className="note-mount">
          <div className="note-sheet">
            <ul>
              {items.map(([icon, name, text]) => (
                <li key={icon}>
                  <AtlasIcon name={icon} size={25} />
                  <span>
                    <strong>{name}</strong>
                    <small>{text}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
