import { expect, test } from "bun:test";
import { documentedFooterDifference, type FooterEvidence } from ".";

const issue =
  "ida: movimento ausente na candidata: summary / backgroundColor[0] (180ms, 0, -15)";

function evidence(): FooterEvidence {
  const resting = "rgb(242, 247, 252)";
  const hovered = "rgb(227, 237, 252)";
  const panel = {
    pointer: { x: 195, y: 422, scroll: 1692 },
    viewport: 844,
    document: 2536,
    mainEnd: 2336,
    footer: { top: 2340, bottom: 2536 },
    scroll: 1692,
    box: { x: 19, y: 2081, width: 352, height: 54 },
    onlySummary: true,
    open: false,
    hovered: true,
    underPointer: true,
    color: hovered,
    transition: "0.18s 0s ease",
  };
  const palette = { open: [resting, resting], closed: [resting, hovered] };

  return {
    reference: { panel, palette },
    candidate: {
      panel: {
        ...structuredClone(panel),
        pointer: { x: 195, y: 427, scroll: 1687 },
        document: 2336,
        footer: null,
        scroll: 1492,
        hovered: false,
        underPointer: false,
        color: resting,
      },
      palette: structuredClone(palette),
    },
  };
}

test("atribui o hover ao limite de rolagem criado pela remoção do rodapé", () => {
  expect(documentedFooterDifference(issue, evidence())).toContain("rodapé");
});

test("mantém as diferenças de cor, movimento e posição com causas próprias", () => {
  const sample = evidence();
  expect(
    documentedFooterDifference(issue.replace("summary", "span"), sample),
  ).toBeUndefined();
  expect(
    documentedFooterDifference(issue.replace("180ms", "250ms"), sample),
  ).toBeUndefined();

  sample.candidate.palette.closed[1] = "rgb(227, 207, 252)";
  expect(documentedFooterDifference(issue, sample)).toBeUndefined();

  const moved = evidence();
  moved.candidate.panel.box.y += 5;
  expect(documentedFooterDifference(issue, moved)).toBeUndefined();

  const ambiguous = evidence();
  ambiguous.reference.panel.onlySummary = false;
  expect(documentedFooterDifference(issue, ambiguous)).toBeUndefined();

  const scrollable = evidence();
  scrollable.candidate.panel.document += 24;
  expect(documentedFooterDifference(issue, scrollable)).toBeUndefined();
});
