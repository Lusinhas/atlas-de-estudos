import type { Line } from "../../model";
import { plain } from "../versions";
import type { RecordLine } from "./records";

export function rotated(line: Line): boolean {
  const [x, y, right, bottom] = line.box;

  return bottom - y > (right - x) * 1.2 && /\p{L}{3}/u.test(line.text);
}

export function scope(entries: RecordLine[], labels: Line[]): RecordLine[] {
  const starts = new Set(
    entries.flatMap((entry, i) => {
      const previous = entries[i - 1];

      return previous && entry.number <= previous.number ? [entry.number] : [];
    }),
  );
  const runs: RecordLine[][] = [];

  for (const entry of entries) {
    const run = runs.at(-1);

    if (!run?.length || starts.has(entry.number)) {
      runs.push([entry]);
    } else {
      run.push(entry);
    }
  }

  return runs.flatMap((run) => assign(run, labels));
}

function assign(run: RecordLine[], labels: Line[]): RecordLine[] {
  const first = run[0];
  const last = run.at(-1);

  if (!first || !last) {
    return run;
  }

  const within = labels.filter((line) => {
    const y = (line.box[1] + line.box[3]) / 2;

    return line.box[2] < first.x && y >= first.y - 8 && y <= last.y + 12;
  });

  const right = Math.max(...within.map((l) => l.box[2]));
  const names = within.filter((l) => l.box[2] >= right - 1);

  const [name] = names;

  if (!name || names.length !== 1) {
    return run;
  }

  const label = plain(name.text);

  return run.map((e) => ({ ...e, group: [label] }));
}
