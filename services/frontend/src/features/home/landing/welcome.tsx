import { Books } from "~/features/home/art";
import { legacyAddress } from "~/features/identity/links";
import { useSite } from "~/ui/brand";
import { ButtonLink, Icon } from "~/ui/elements";
import { Scene } from "~/ui/scene";

export function Welcome({ guest = false }: { guest?: boolean }) {
  const { shortName } = useSite();
  const introduction = guest
    ? "Entre para estudar por disciplina, resolver questões de provas anteriores e acompanhar cada passo da resolução."
    : "Estude por disciplina, resolva questões de provas anteriores e confira cada passo da resolução.";

  return (
    <section className="sheet welcome" data-area="study" aria-labelledby="atlas-titulo">
      <div className="welcome-copy">
        <h1 id="atlas-titulo">Preparação para o vestibular</h1>
        <p className="welcome-lead">{introduction}</p>
        <div className="actions">
          <ButtonLink
            href={guest ? legacyAddress("entrar", "/aulas") : "/aulas"}
            primary
            press
          >
            Explorar aulas <Icon name="arrow" size={18} />
          </ButtonLink>
          <ButtonLink href="#plataforma" press>
            {`Conhecer o ${shortName}`}
            <Icon name="down" size={16} />
          </ButtonLink>
        </div>
      </div>
      <div className="welcome-stage">
        <Scene model="stack" preset="hero" width={560} height={440} />
        <Books />
      </div>
    </section>
  );
}
