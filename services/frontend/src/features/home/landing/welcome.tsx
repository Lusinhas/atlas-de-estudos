import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { StudyObject } from "~/ui/sculpture";

export function Welcome({ guest = false }: { guest?: boolean }) {
  const introduction =
    "Aulas, questões comentadas e provas originais dos vestibulares brasileiros.";
  const invitation = guest
    ? "Entre com sua conta de estudante para acessar o acervo."
    : "Um só lugar para entender, praticar e revisar.";

  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <div className="wrap welcome-grid">
        <div className="welcome-copy">
          <h1 id="welcome-title">
            <span>Seu mundo</span>{" "}
            <span>
              de <em>estudos.</em>
            </span>
          </h1>
          <p className="welcome-introduction">{`${introduction} ${invitation}`}</p>
          <div className="actions welcome-actions">
            <ButtonLink href="#plataforma" primary press>
              Conhecer o Atlas <AtlasIcon name="arrow" size={19} />
            </ButtonLink>
            <ButtonLink href="/aulas" press>
              <AtlasIcon name={guest ? "lock" : "lesson"} size={19} /> Explorar aulas
            </ButtonLink>
          </div>
        </div>
        <div className="poster-mount">
          <div className="poster">
            <div className="poster-frame" aria-hidden="true" />
            <div className="poster-object">
              <StudyObject kind="books" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
