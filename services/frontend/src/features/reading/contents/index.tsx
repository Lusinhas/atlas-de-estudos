import { useMemo } from "react";
import { Box } from "~/features/reading/boxes";
import { Icon, PanelSummary } from "~/ui/elements";
import { Ahead, type Flow, Items } from "./list";
import { useReadState } from "./spy";
import type { Entry } from "./theory";

export { type Entry, entries } from "./entries";
export type { Flow } from "./list";
export { sectionMinutes } from "./theory";

interface Props {
  links: Entry[];
  minutes: ReadonlyMap<string, number>;
  flow: Flow;
  strategy?: boolean;
}

export function Outline(props: Props) {
  const outline = useOutline(props);

  if (!outline) {
    return null;
  }

  return (
    <Box
      tag="nav"
      title={outline.title}
      className="st-outline"
      aside={<span className="sheet-label">{outline.progress}</span>}
      bare
    >
      <Items links={props.links} state={outline.state} minutes={props.minutes} />
      <Ahead flow={props.flow} />
    </Box>
  );
}

export function Fold(props: Props) {
  const outline = useOutline(props);

  if (!outline) {
    return null;
  }

  return (
    <details className="sheet st-fold disclosure">
      <PanelSummary>
        <Icon name="list" size={16} />
        <span className="st-fold-title">Sumário</span>
        <span className="st-fold-progress">{outline.progress}</span>
        <Icon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <nav aria-label={outline.title}>
          <Items links={props.links} state={outline.state} minutes={props.minutes} />
          <Ahead flow={props.flow} />
        </nav>
      </div>
    </details>
  );
}

function useOutline({ links, flow, strategy }: Props) {
  const ids = useMemo(() => links.map((link) => link.id), [links]);
  const state = useReadState(ids, flow.complete && flow.mode === "teoria");
  const top = links.filter((link) => link.depth === 0);
  const read = top.filter((link) => state.read.has(link.id)).length;
  const unit = flow.mode === "teoria" ? ["seção", "seções"] : ["parte", "partes"];

  if (links.length < 2) {
    return undefined;
  }

  return {
    state,
    title: `Nesta ${strategy ? "estratégia" : "aula"}`,
    progress: `${read} de ${top.length} ${top.length === 1 ? unit[0] : unit[1]}`,
  };
}
