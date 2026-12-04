import type { Extracted } from "../../model";

export function anomalies(items: Extracted[]) {
  const sizes = new Map<number, number>();
  const labels = new Set<string>();
  const repeats = new Set<string>();

  for (const item of items) {
    const n = item.choices.length;

    if (n >= 3) {
      sizes.set(n, (sizes.get(n) ?? 0) + 1);
    }

    const key = identity(item);

    if (labels.has(key)) {
      repeats.add(key);
    }

    labels.add(key);
  }

  const mode = Array.from(sizes).sort((a, b) => b[1] - a[1])[0];
  const total = Array.from(sizes.values()).reduce((a, b) => a + b, 0);

  for (const item of items) {
    if (item.label.includes("/")) {
      item.ambiguousNumber = true;
      item.issues.push(
        "Numeração dupla na prova. Conferir a correspondência do caderno com o gabarito.",
      );
    }

    if (repeats.has(identity(item))) {
      item.ambiguousNumber = true;
      item.issues.push("Numeração repetida no caderno. Conferir a seção e a origem.");
    }

    if (
      mode &&
      mode[1] >= 3 &&
      mode[1] / total >= 0.8 &&
      item.choices.length &&
      item.choices.length !== mode[0]
    ) {
      item.issues.push("Conferir quantidade de alternativas diferente das demais.");
    }
  }
}

function identity(item: Extracted) {
  const section = item.label.match(/^[A-Z]+/u)?.[0] ?? "";

  return section + String(item.number);
}
