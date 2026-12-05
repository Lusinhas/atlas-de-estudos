import { ButtonLink, Icon } from "~/ui/elements";

export function Welcome({ guest = false }: { guest?: boolean }) {
  const introduction =
    "Aulas, questões comentadas e provas originais dos vestibulares brasileiros.";
  const invitation = guest
    ? "Entre com sua conta de estudante para acessar o acervo."
    : "Um só lugar para entender, praticar e revisar.";

  return (
    <section className="welcome">
      <div className="wrap welcome-grid">
        <div className="welcome-copy">
          <h1>
            Seu mundo
            <br />
            de <em>estudos.</em>
          </h1>
          <p>{`${introduction} ${invitation}`}</p>
          <div className="actions">
            <ButtonLink href="#plataforma" primary>
              Conhecer o Atlas <Icon name="arrow" size={19} />
            </ButtonLink>
            <ButtonLink href="/aulas">
              <Icon name={guest ? "lock" : "lesson"} size={19} /> Explorar aulas
            </ButtonLink>
          </div>
        </div>
        <div className="poster-mount">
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
      </div>
    </section>
  );
}
