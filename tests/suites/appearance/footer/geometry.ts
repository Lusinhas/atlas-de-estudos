export type Pointer = { x: number; y: number; scroll: number };

export type ClosedPanel = {
  pointer: Pointer;
  viewport: number;
  document: number;
  mainEnd: number;
  footer: { top: number; bottom: number } | null;
  scroll: number;
  box: { x: number; y: number; width: number; height: number };
  onlySummary: boolean;
  open: boolean;
  hovered: boolean;
  underPointer: boolean;
  color: string;
  transition: string;
};

export type Palette = { open: string[]; closed: string[] };

export type FooterObservation = { panel: ClosedPanel; palette: Palette };

export type FooterEvidence = {
  reference: FooterObservation;
  candidate: FooterObservation;
};

export function footerMovesPointer(a: ClosedPanel, b: ClosedPanel) {
  const near = (x: number, y: number) => Math.abs(x - y) <= 1;
  if (!a.onlySummary || !b.onlySummary || a.open || b.open) {
    return false;
  }

  if (!a.footer || b.footer || a.viewport !== b.viewport) {
    return false;
  }

  const footerSpace = a.document - a.mainEnd;
  const missingHeight = a.document - b.document;
  if (
    a.footer.top < a.mainEnd - 1 ||
    !near(a.footer.bottom, a.document) ||
    !near(b.mainEnd, b.document) ||
    !near(missingHeight, footerSpace) ||
    missingHeight < a.box.height ||
    !near(b.scroll + b.viewport, b.document)
  ) {
    return false;
  }

  const inside = (scroll: number) =>
    b.pointer.x >= b.box.x &&
    b.pointer.x < b.box.x + b.box.width &&
    b.pointer.y + scroll >= b.box.y &&
    b.pointer.y + scroll < b.box.y + b.box.height;

  return (
    a.hovered &&
    a.underPointer &&
    !b.hovered &&
    !b.underPointer &&
    near(a.pointer.x, b.pointer.x) &&
    near(a.pointer.y + a.pointer.scroll, b.pointer.y + b.pointer.scroll) &&
    near(a.box.x, b.box.x) &&
    near(a.box.y, b.box.y) &&
    near(a.box.width, b.box.width) &&
    near(a.box.height, b.box.height) &&
    b.scroll < b.pointer.scroll &&
    !inside(b.scroll) &&
    inside(Math.min(b.pointer.scroll, b.scroll + missingHeight)) &&
    inside(a.scroll)
  );
}
