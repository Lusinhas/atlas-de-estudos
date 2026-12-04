import type { Page } from "../../model";
import { cancellations } from "./numbers";

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();
const marker = /^\s*\(?([*X]+)\)?\s*[.:–-]?\s*/u;
const voided = /\b(?:ANULAD[AO]S?|CANCELAD[AO]S?)\b/u;
const decision = /\b(?:OPTOU POR|DECIDIU) (?:ANULAR|CANCELAR) (?:A|ESTA) QUESTAO\b/u;
const uncertain = /\b(?:NAO|NUNCA|SE|CASO|TALVEZ)\b/u;
const awarded = /(?:PONTUA|CORRET).{0,100}\bTODOS OS CANDIDATOS\b/u;
const numbered = /\bQUESTAO\s+(?:N[º°.O]*\s*)?(\d+)\b/u;

export class Legend {
  private readonly general = new Set<string>();
  private readonly corrections = new Set<string>();
  private readonly specific = new Map<number, string>();

  constructor(pages: Page[]) {
    for (const page of pages) {
      const lines = page.lines.map((line) => plain(line.text));

      for (const [i, text] of lines.entries()) {
        this.read(text, lines.slice(i + 1, i + 5));
      }
    }
  }

  cancels(value: string, number: number): boolean {
    return this.general.has(value) || this.specific.get(number) === value;
  }

  corrects(value: string): boolean {
    return this.corrections.has(value);
  }

  private read(text: string, following: string[]) {
    const symbol = marker.exec(text);

    if (!symbol?.[1]) {
      return;
    }

    const note = text.slice(symbol[0].length).trim();
    const numbers = cancellations(note);

    if (numbers.length) {
      for (const number of numbers) {
        this.specific.set(number, symbol[1]);
      }

      return;
    }

    if (/^(?:RESPOSTAS?|GABARITOS?) (?:RETIFICAD[AO]S?|CORRIGID[AO]S?)\b/u.test(note)) {
      this.corrections.add(symbol[1]);

      return;
    }

    const action = decision.exec(note);
    const affirmative = action && !uncertain.test(note.slice(0, action.index));
    const label = /^(?:QUEST(?:AO|OES)\s+)?(?:ANULAD[AO]|CANCELAD[AO])/u;

    const general = label.test(note) && !/\d/u.test(note);

    if (general || (affirmative && !numbered.test(note))) {
      this.general.add(symbol[1]);

      return;
    }

    const id = numbered.exec(note);

    const confirmed = !uncertain.test(note) && voided.test(note);

    if (id && (confirmed || awarded.test([note, ...following].join(" ")))) {
      this.specific.set(Number(id[1]), symbol[1]);
    }
  }
}
