import { ButtonLink, Icon } from "~/ui/elements";

export function Welcome() {
  return (
    <section className="welcome">
      <div className="wrap welcome-grid">
        <div className="welcome-copy">
          <h1>
            Seu mundo
            <br />
            de <em>estudos.</em>
          </h1>
          <p>
            Aulas, questões comentadas e provas originais dos vestibulares brasileiros.
            Um só lugar para entender, praticar e revisar.
          </p>
          <div className="actions">
            <ButtonLink href="#plataforma" primary>
              Conhecer o Atlas <Icon name="arrow" size={19} />
            </ButtonLink>
            <ButtonLink href="/aulas">
              <Icon name="lesson" size={19} /> Explorar aulas
            </ButtonLink>
          </div>
        </div>
        <div className="poster">
          <div>
            <img
              fetchPriority="high"
              decoding="async"
              src="/art/sections/student.png"
              alt=""
            />
          </div>
        </div>
      </div>
    </section>
  );
}
