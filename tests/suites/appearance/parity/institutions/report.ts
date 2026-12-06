import type { Observation } from "~/appearance/parity/geometry/anchors";
import type { discoverBoardRedesign } from ".";
import type { observeInstitutions } from "./observation";

type Board = Awaited<ReturnType<typeof discoverBoardRedesign>>;
type Snapshot = Awaited<ReturnType<typeof observeInstitutions>>;
type Anchor = Observation["anchors"][number];

export function explainBoardRedesign(
  issues: string[],
  reference: Observation,
  board?: Board,
) {
  if (!board) {
    return { issues };
  }

  if (!("former" in board) || !board.former || !board.current) {
    return { issues: [...issues, ...board.issues] };
  }

  const { former, current } = board;
  const evidence = {
    reference: { area: former.area, title: former.title, selected: former.selected },
    candidate: { area: current.area, title: current.title, selected: current.selected },
    institutions: current.options.map(({ name }) => name),
  };
  if (board.issues.length) {
    return { issues: [...issues, ...board.issues], board: evidence };
  }

  const recognized = new Set(
    reference.anchors
      .filter((anchor) => replaced(anchor, former))
      .map(({ key }) => `componente ausente na candidata: ${key}`),
  );
  return {
    issues: issues.filter((issue) => !recognized.has(issue)),
    expectedDifferences: issues
      .filter((issue) => recognized.has(issue))
      .map((issue) => ({
        issue,
        reason:
          "O link da instituição virou uma opção do grupo multisseleção, com legenda própria.",
      })),
    board: evidence,
  };
}

function replaced(anchor: Anchor, former: Snapshot) {
  const lookup = anchor.key.slice(0, anchor.key.lastIndexOf("#"));
  return (
    (lookup.endsWith(`/h2:${former.title}`) && equalBox(anchor, former.titleBox)) ||
    former.options.some(
      ({ name, box }) => lookup.endsWith(`/a:${name}`) && equalBox(anchor, box),
    )
  );
}

function equalBox(anchor: Anchor, box: Snapshot["titleBox"]) {
  return (
    !!box &&
    Math.abs(anchor.left - box.x) < 0.5 &&
    Math.abs(anchor.top - box.y) < 0.5 &&
    Math.abs(anchor.width - box.width) < 0.5 &&
    Math.abs(anchor.height - box.height) < 0.5
  );
}
