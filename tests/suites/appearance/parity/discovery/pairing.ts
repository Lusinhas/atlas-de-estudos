import type { Control } from ".";

type Pair = { reference: Control; candidate: Control };
type Index = (control: Control) => string;
const tuple = (...parts: string[]) =>
  JSON.stringify(
    parts.map((part) => part.normalize("NFC").replace(/\s+/g, " ").trim()),
  );
const qualifier = (control: Control) => (control.role === "radio" ? control.value : "");
const action = (control: Control) =>
  tuple(control.destination, control.formMethod, control.formAction);
const named = (control: Control) =>
  tuple(control.frame, control.role, control.name, qualifier(control));
const exact = (control: Control) =>
  tuple(named(control), action(control), control.type);
export const identity = (control: Control) => tuple(exact(control), control.context);

function group(items: Set<Control>, key: Index) {
  const buckets = new Map<string, Control[]>();
  for (const item of items) {
    const mark = key(item);
    if (mark) {
      const entries = buckets.get(mark) ?? [];
      entries.push(item);
      buckets.set(mark, entries);
    }
  }

  return buckets;
}

export function pairControls(reference: Control[], candidate: Control[]) {
  const left = new Set(reference);
  const right = new Set(candidate);
  const pairs: Pair[] = [];
  const issues: string[] = [];

  function match(key: Index, duplicates = false) {
    const targets = group(right, key);
    for (const [mark, sources] of group(left, key)) {
      const matches = targets.get(mark);
      if (!matches || (!duplicates && (sources.length !== 1 || matches.length !== 1))) {
        continue;
      }

      const count = Math.min(sources.length, matches.length);
      for (let index = 0; index < count; index++) {
        const source = sources[index];
        const target = matches[index];
        left.delete(source);
        right.delete(target);
        const changed = differences(source, target);
        if (changed.length) {
          issues.push(`Controle alterado ${caption(source)}: ${changed.join(", ")}.`);
        }

        if (!changed.includes("destino") && !changed.includes("tipo")) {
          pairs.push({ reference: source, candidate: target });
        }
      }
    }
  }

  match((item) => tuple(identity(item), item.field, qualifier(item)), true);
  match(identity);
  match(exact);
  match((item) => (item.name ? tuple(named(item), item.context) : ""));
  match((item) => (item.name ? named(item) : ""));
  match((item) =>
    item.destination
      ? tuple(item.frame, item.role, item.destination, item.context)
      : "",
  );
  for (const item of left) {
    issues.push(`Controle ausente na candidata: ${caption(item)}`);
  }

  for (const item of right) {
    issues.push(`Controle extra na candidata: ${caption(item)}`);
  }

  return { pairs, issues };
}

function differences(left: Control, right: Control) {
  const changes: string[] = [];
  if (left.name !== right.name) {
    changes.push("nome acessível");
  }

  if (left.type !== right.type) {
    changes.push("tipo");
  }

  if (action(left) !== action(right)) {
    changes.push("destino");
  }

  if (left.state !== right.state) {
    changes.push("estado");
  }

  return changes;
}

function caption(control: Control) {
  return [
    control.role,
    control.name || control.destination || "(sem nome)",
    control.context,
    control.frame,
  ]
    .filter(Boolean)
    .join(" · ");
}
