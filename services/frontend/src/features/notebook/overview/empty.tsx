import { AtlasIcon, ButtonLink, Illustration } from "~/ui/elements";

export function EmptyBook() {
  return (
    <div className="nb-empty">
      <div className="nb-illustration">
        <Illustration src="/art/sections/notebook-empty.png" />
      </div>
      <div>
        <h3>Comece seu caderno</h3>
        <p>
          Abra uma aula e salve sua primeira anotação. Suas respostas e rascunhos de
          redação também ficam reunidos aqui.
        </p>
        <div className="actions">
          <ButtonLink primary href="/aulas">
            <AtlasIcon name="lesson" size={19} />
            Explorar aulas
          </ButtonLink>
          <ButtonLink href="/questoes">Praticar questões</ButtonLink>
        </div>
      </div>
    </div>
  );
}
