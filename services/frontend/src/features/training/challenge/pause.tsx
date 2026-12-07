import { Banner, Trail } from "~/features/study/layout";
import { ButtonLink } from "~/ui/elements";
import type { Origin } from "./guard";

export function Pause({ until, section }: { until: number; section: Origin }) {
  const time = new Date(until).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="st-swap">
      <Trail items={[["Início", "/"], section, ["Pausa no treino surpresa"]]} />
      <Banner
        area="training"
        eyebrow="Treino surpresa"
        title="Pausa após o treino surpresa"
        description={`Retome esta disciplina às ${time}.`}
        image="/art/sections/tracks.png"
      >
        <ButtonLink href="/aulas">Voltar à biblioteca</ButtonLink>
        <ButtonLink href="/treinos">Ver treinos guiados</ButtonLink>
      </Banner>
    </div>
  );
}
