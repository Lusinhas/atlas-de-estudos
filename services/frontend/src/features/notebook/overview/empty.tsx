import { AtlasIcon, ButtonLink, Illustration } from "~/ui/elements";

export function EmptyBook() {
  return (
    <section className="panel empty nb-empty" aria-labelledby="nb-empty-title">
      <Illustration
        src="/art/sections/notebook-empty.png"
        as="div"
        className="nb-art"
      />
      <h3 id="nb-empty-title">Comece seu caderno</h3>
      <p>
        Abra uma aula e salve sua primeira anotação. Suas respostas e rascunhos de
        redação também ficam reunidos aqui.
      </p>
      <div className="actions">
        <ButtonLink primary href="/aulas">
          <AtlasIcon name="lesson" size={16} />
          Explorar aulas
        </ButtonLink>
        <ButtonLink href="/questoes">
          <AtlasIcon name="question" size={16} />
          Praticar questões
        </ButtonLink>
      </div>
    </section>
  );
}
