import { Art, Button, Icon } from "@/ui";

export function Welcome() {
  return (
    <div className="notebookWelcome">
      <div className="notebookPicture">
        <Art name="section/notebook-empty" />
      </div>
      <div className="notebookFirst">
        <h3>Comece seu caderno</h3>
        <p>
          Abra uma aula e salve sua primeira anotação. Suas respostas e rascunhos de
          redação também ficam reunidos aqui.
        </p>
        <div className="actions">
          <Button to="/aulas">
            <Icon name="book" />
            Explorar aulas
          </Button>
          <Button to="/questoes" variant="light">
            Praticar questões
          </Button>
        </div>
      </div>
    </div>
  );
}
