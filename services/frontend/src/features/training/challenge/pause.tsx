import { Banner } from "~/features/study/layout";
import { ButtonLink } from "~/ui/elements";
import { Crumb, type CrumbStep } from "~/ui/page";

const title = "Pausa após o treino surpresa";

export function Pause({ until, trail }: { until: number; trail: CrumbStep[] }) {
  const time = new Date(until).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="st-swap">
      <Crumb trail={[...trail, { label: title }]} />
      <Banner
        area="training"
        eyebrow="Treino surpresa"
        title={title}
        description={`Retome esta disciplina às ${time}.`}
        image="/art/sections/tracks.png"
      >
        <ButtonLink href="/aulas">Voltar à biblioteca</ButtonLink>
        <ButtonLink href="/treinos">Ver treinos guiados</ButtonLink>
      </Banner>
    </div>
  );
}
