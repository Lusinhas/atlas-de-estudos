import { useSite } from "~/ui/brand";
import { ButtonLink, Icon } from "~/ui/elements";
import { Scene } from "~/ui/scene";

export function Welcome({ guest = false }: { guest?: boolean }) {
  const { shortName } = useSite();
  const introduction =
    "Aulas, questões comentadas e provas originais dos vestibulares brasileiros.";
  const invitation = guest
    ? "Entre com sua conta de estudante para acessar o acervo."
    : "Um só lugar para entender, praticar e revisar.";

  return (
    <section className="welcome" data-area="study" aria-labelledby="atlas-titulo">
      <div className="wrap welcome-grid">
        <div className="welcome-copy">
          <h1 id="atlas-titulo">
            Seu mundo
            <br />
            de <em>estudos.</em>
          </h1>
          <p className="welcome-lead">{`${introduction} ${invitation}`}</p>
          <div className="actions">
            <ButtonLink href="/aulas" primary press>
              <Icon name={guest ? "lock" : "lesson"} size={16} /> Explorar aulas
            </ButtonLink>
            <ButtonLink href="#plataforma" press>
              {`Conhecer o ${shortName} `}
              <Icon name="arrow" size={16} />
            </ButtonLink>
          </div>
        </div>
        <div className="welcome-stage">
          <Scene model="stack" preset="hero" width={560} height={440} />
        </div>
      </div>
    </section>
  );
}
