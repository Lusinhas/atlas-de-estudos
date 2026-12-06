import { AtlasIcon, ButtonLink } from "~/ui/elements";

const items = [
  ["edit", "Anotações de aula", "Suas ideias junto da leitura."],
  ["question", "Questões para rever", "Os exercícios que você marcou."],
  ["lock", "Sincronização privada", "Um cofre protegido por criptografia."],
];

export function Notebook() {
  return (
    <section className="wrap note-feature">
      <div className="note-intro">
        <span className="note-icon">
          <AtlasIcon name="notebook" size={30} />
        </span>
        <h2>Um caderno que acompanha você.</h2>
        <p>
          Reúna respostas, anotações e rascunhos. Ao trocar de aparelho, leve seu
          progresso com a frase de sincronização.
        </p>
        <ButtonLink href="/caderno" press>
          Conhecer o caderno <AtlasIcon name="arrow" size={19} />
        </ButtonLink>
      </div>
      <div className="note-mount">
        <div className="note-sheet">
          <h3>No seu caderno</h3>
          <ul>
            {items.map(([icon, name, text]) => (
              <li key={icon}>
                <AtlasIcon name={icon} size={29} />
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
