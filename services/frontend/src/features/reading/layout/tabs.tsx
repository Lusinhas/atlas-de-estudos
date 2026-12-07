import { Contents } from "~/features/reading/contents";
import { type Mode, ModeRail, type ModeState } from "~/features/reading/modes";
import type { Reading } from "~/features/reading/publication";
import { Icon } from "~/ui/elements";
import { Sizes } from "./sizes";

export { labels, type Mode, modeLink, modesFor } from "~/features/reading/modes";

interface Props {
  mode: Mode;
  modes: readonly Mode[];
  change: (next: Mode) => void;
  path: string;
  size: number;
  setSize: (size: number) => void;
  data: Reading;
  state: ModeState;
  strategy: boolean;
}

export function Tabs(p: Props) {
  const reading = p.mode !== "rapida";

  return (
    <nav aria-label="Abas da aula" className="st-tabs">
      <ModeRail
        mode={p.mode}
        modes={p.modes}
        change={p.change}
        path={p.path}
        state={p.state}
      />
      <div className="st-options">
        {reading && <Contents data={p.data} mode={p.mode} strategy={p.strategy} />}
        {reading && <Sizes size={p.size} setSize={p.setSize} />}
        <a
          className="button quiet small st-offline"
          href={`/caderno/sem-rede?aula=${encodeURIComponent(p.data.lesson.id)}`}
          title="Baixar para estudar sem rede"
        >
          <Icon name="download" size={16} />
          Sem rede
        </a>
      </div>
    </nav>
  );
}
