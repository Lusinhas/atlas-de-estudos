import { Icon, type IconName } from "../../../ui/shell";
import { Button } from "../../../ui/styles";

const records: [IconName, string, string][] = [
  ["pencil", "Anotações de aula", "Suas ideias junto da leitura."],
  ["question", "Questões para rever", "Os exercícios que você marcou."],
  ["lock", "Sincronização privada", "Um cofre protegido por criptografia."],
];

export function NotebookCard() {
  return (
    <section className="atlas-home-notebook" aria-labelledby="atlas-notebook-heading">
      <div className="atlas-notebook-intro">
        <span className="atlas-notebook-tag">
          <Icon name="notebook" size={23} />
        </span>
        <h2 className="atlas-home-title" id="atlas-notebook-heading">
          Um caderno que acompanha você.
        </h2>
        <p>
          Reúna respostas, anotações e rascunhos. Ao trocar de aparelho, leve seu
          progresso com a frase de sincronização.
        </p>
        <Button href="/caderno" variant="secondary">
          Conhecer o caderno <Icon name="arrow" size={17} />
        </Button>
      </div>
      <div className="atlas-notebook-sheet">
        <h3>No seu caderno</h3>
        <ul>
          {records.map(([icon, title, copy]) => (
            <li key={icon}>
              <Icon name={icon} size={23} />
              <span>
                <strong>{title}</strong>
                <small>{copy}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
