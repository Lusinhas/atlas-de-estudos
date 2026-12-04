import { gaps } from "./gaps";

export type Group = string[];
export interface Entry {
  number: number;
  value: string;
  group: Group;
}

export class AnswerBook {
  readonly items = new Map<number, string>();
  readonly issues = new Set<string>();
  private readonly conflicts = new Set<number>();

  add({ number, value }: Entry) {
    if (!Number.isSafeInteger(number) || number < 1) {
      this.issues.add(`Número fora do intervalo esperado: ${number}.`);

      return;
    }

    if (value.startsWith("?")) {
      this.issues.add(`Marca ambígua na questão ${number}: ${value.slice(1)}.`);
      this.conflicts.add(number);
      this.items.delete(number);

      return;
    }

    if (this.conflicts.has(number)) {
      return;
    }

    const previous = this.items.get(number);

    if (previous && previous !== value) {
      const detail = `${previous} / ${value}`;
      this.issues.add(`Respostas divergentes na questão ${number}: ${detail}.`);
      this.conflicts.add(number);
      this.items.delete(number);
    } else {
      this.items.set(number, value);
    }
  }

  finish(expected?: number) {
    const ordered = [...this.items].sort(([a], [b]) => a - b);

    if (expected !== undefined) {
      const numbers = ordered.map(([id]) => id);
      const first = numbers[0] ?? 1;
      const last = numbers.at(-1) ?? 0;
      const offset = first > 1 && last - first + 1 === expected ? first - 1 : 0;
      const upper = offset + expected;
      const missing = gaps(
        numbers.filter((n) => n <= upper),
        upper,
        1 + offset,
      );

      if (last > upper) {
        this.issues.add(
          `Numeração impressa chega a ${last}; confira o total esperado.`,
        );
      }

      if (missing.length) {
        this.issues.add(`Questões sem resposta confirmada: ${missing.join(", ")}.`);
      }
    }

    return {
      items: new Map(ordered),
      issues: [...this.issues],
    };
  }
}
