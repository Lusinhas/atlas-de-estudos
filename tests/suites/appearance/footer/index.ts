import { type FooterEvidence, footerMovesPointer } from "./geometry";

export { closedPanel, recordPointer } from "./capture";
export type { FooterEvidence, FooterObservation } from "./geometry";
export { palette } from "./palette";

export function documentedFooterDifference(issue: string, evidence?: FooterEvidence) {
  const match =
    /^(ida|volta): movimento ausente na candidata: summary \/ backgroundColor\[([01])\] \(180ms,/.exec(
      issue,
    );
  if (!match || !evidence) {
    return;
  }

  const { reference, candidate } = evidence;
  const a = reference.panel;
  const b = candidate.panel;
  if (!footerMovesPointer(a, b) || !a.transition || a.transition !== b.transition) {
    return;
  }

  const colors = reference.palette;
  if (
    colors.closed.length !== 2 ||
    colors.open.length !== 2 ||
    ![...colors.open, ...colors.closed].every((color) => color.startsWith("rgb")) ||
    colors.open[0] !== colors.open[1] ||
    colors.closed[0] !== colors.open[0] ||
    colors.closed[0] === colors.closed[1] ||
    a.color !== colors.closed[1] ||
    b.color !== colors.closed[0] ||
    JSON.stringify(colors) !== JSON.stringify(candidate.palette)
  ) {
    return;
  }

  return "A remoção do rodapé limita a rolagem e afasta o botão Comentários do ponteiro. As cores e a transição coincidem sob o mesmo estado de hover.";
}
