import type { Line } from "../model";

export function breaks(lines: Line[]) {
  const width = Math.max(0, ...lines.map((line) => line.box[2] - line.box[0]));
  const marked = new Set<Line>();
  let run: Line[] = [];

  function finish() {
    if (run.length >= 3) {
      for (const line of run.slice(1)) {
        marked.add(line);
      }
    }

    run = [];
  }

  for (const line of lines) {
    const last = run.at(-1);
    const short = line.text.length < 55 && line.box[2] - line.box[0] < width * 0.78;

    if (
      !short ||
      (last &&
        (last.page !== line.page ||
          last.column !== line.column ||
          Math.abs(last.box[0] - line.box[0]) > 6 ||
          line.box[1] - last.box[3] > 9))
    ) {
      finish();
    }

    if (short) {
      run.push(line);
    }
  }

  finish();

  return marked;
}

export function heading(line: Line) {
  return (
    line.text.trim().length < 110 &&
    (/^(?:texto|fragmento|documento)\s+(?:\d+|[ivxlcdm]+)\.?$/iu.test(
      line.text.trim(),
    ) ||
      (/^\[b\][\s\S]+\[\/b\]$/u.test(line.rich) &&
        !/[.:;!?]$/u.test(line.text.trim()) &&
        !line.rich.slice(3, -4).includes("[/b]")))
  );
}

export function sameParagraph(last: Line | undefined, next: Line) {
  return (
    last?.page === next.page && last.column === next.column && last.block === next.block
  );
}

export function joinLine(first: string, next: string) {
  if (first.endsWith("\u00ad")) {
    return first.slice(0, -1) + next;
  }

  return first + (first.endsWith("-") ? "\n" : " ") + next;
}
