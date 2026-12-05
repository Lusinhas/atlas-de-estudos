import { Button, Icon } from "@/ui";

export function Journal() {
  return (
    <section className="wrap journal">
      <div className="journalIntro">
        <span className="journalStamp">
          <Icon name="notebook" size={30} />
        </span>
        <h2>Um caderno que acompanha você.</h2>
        <p>
          Reúna respostas, anotações e rascunhos. Ao trocar de aparelho, leve seu
          progresso com a frase de sincronização.
        </p>
        <Button to="/caderno" variant="light">
          Conhecer o caderno <Icon name="arrow" />
        </Button>
      </div>
      <div className="journalPaper">
        <h3>No seu caderno</h3>
        <ul>
          <li>
            <Icon name="write" />
            <div>
              <strong>Anotações de aula</strong>
              <small>Suas ideias junto da leitura.</small>
            </div>
          </li>
          <li>
            <Icon name="question" />
            <div>
              <strong>Questões para rever</strong>
              <small>Os exercícios que você marcou.</small>
            </div>
          </li>
          <li>
            <Icon name="lock" />
            <div>
              <strong>Sincronização privada</strong>
              <small>Um cofre protegido por criptografia.</small>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
