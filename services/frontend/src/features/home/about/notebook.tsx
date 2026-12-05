import { ButtonLink, Icon } from "~/ui/elements";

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
          <Icon name="notebook" size={25} />
        </span>
        <h2>Um caderno que acompanha você.</h2>
        <p>
          Reúna respostas, anotações e rascunhos. Ao trocar de aparelho, leve seu
          progresso com a frase de sincronização.
        </p>
        <ButtonLink href="/caderno">
          Conhecer o caderno <Icon name="arrow" size={17} />
        </ButtonLink>
      </div>
      <div className="note-sheet">
        <h3>No seu caderno</h3>
        {items.map(([icon, name, text]) => (
          <div key={icon}>
            <Icon name={icon} size={25} />
            <span>
              <strong>{name}</strong>
              <small>{text}</small>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
