const numbered =
  /^(?:AS\s+)?QUESTOES\s+(.+?)\s+(?:(?:FORAM|ESTAO)\s+)?(?:ANULADAS|CANCELADAS)[.!]?$/u;
const listed = /^(?:QUESTOES\s+)?(?:ANULADAS|CANCELADAS)\s*:\s*(.+?)[.!]?$/u;
const sequence = /^\d+(?:\s*(?:,|;|\bE\b)\s*\d+)*$/u;

export function cancellations(note: string): number[] {
  const list = (numbered.exec(note) ?? listed.exec(note))?.[1];

  if (!list || !sequence.test(list)) {
    return [];
  }

  return (list.match(/\d+/gu) ?? []).map(Number);
}
