import { ButtonLink, Icon } from "~/ui/elements";
import { Scene } from "~/ui/scene";

const items = [
  ["edit", "Anotações de aula", "Suas ideias junto da leitura."],
  ["question", "Questões para rever", "Os exercícios que você marcou."],
  ["lock", "Sincronização privada", "Um cofre protegido por criptografia."],
];

export function Notebook() {
  return (
    <section
      className="notebook-band"
      data-area="notebook"
      aria-labelledby="caderno-titulo"
    >
      <div className="wrap notebook-grid">
        <div className="notebook-copy">
          <p className="band-label">Meu caderno</p>
          <h2 id="caderno-titulo">Leve seu caderno.</h2>
          <p className="band-text">
            Reúna respostas, anotações e rascunhos. Ao trocar de aparelho, leve seu
            progresso com a frase de sincronização.
          </p>
          <ul className="notebook-list">
            {items.map(([icon, name, text]) => (
              <li key={icon}>
                <Icon name={icon} size={20} />
                <span>
                  <strong>{name}</strong>
                  <small>{text}</small>
                </span>
              </li>
            ))}
          </ul>
          <ButtonLink href="/caderno" primary press>
            Conhecer o caderno <Icon name="arrow" size={16} />
          </ButtonLink>
        </div>
        <div className="notebook-sheet" aria-hidden="true">
          <Scene model="notebook" size={320} />
        </div>
      </div>
    </section>
  );
}
