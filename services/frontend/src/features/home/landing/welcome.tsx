import { AtlasIcon, ButtonLink } from "~/ui/elements";

export function Welcome({ guest = false }: { guest?: boolean }) {
  const introduction =
    "Aulas, questões comentadas e provas originais dos vestibulares brasileiros.";
  const invitation = guest
    ? "Entre com sua conta de estudante para acessar o acervo."
    : "Um só lugar para entender, praticar e revisar.";

  return (
    <section className="welcome" data-area="study">
      <div className="wrap welcome-grid">
        <div className="welcome-copy">
          <span className="eyebrow signal">Plataforma de estudos</span>
          <h1>
            Seu mundo
            <br />
            de <em>estudos.</em>
          </h1>
          <p>{`${introduction} ${invitation}`}</p>
          <div className="actions">
            <ButtonLink href="#plataforma" primary press>
              Conhecer o Atlas <AtlasIcon name="arrow" size={16} />
            </ButtonLink>
            <ButtonLink href="/aulas" press>
              <AtlasIcon name={guest ? "lock" : "lesson"} size={16} /> Explorar aulas
            </ButtonLink>
          </div>
          <p className="welcome-hint">
            Pressione <kbd>/</kbd> em qualquer página para buscar no acervo.
          </p>
        </div>
        <div className="welcome-screen" aria-hidden="true">
          <img
            width={128}
            height={128}
            fetchPriority="high"
            decoding="async"
            src="/art/sections/student.png"
            alt=""
          />
        </div>
      </div>
    </section>
  );
}
