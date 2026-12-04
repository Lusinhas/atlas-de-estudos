import type { Line } from "../../model";
import type { Anchor } from "./match";

const prose = /\p{L}{3}/u;
const option = /^\(?([a-e])[).](?:\s|$)/iu;

export function confirmed(lines: Line[], strong: Anchor[], weak: Anchor[]) {
  const possible = weak.filter(
    (item) =>
      compatible(item, strong) &&
      hasBody(lines, item) &&
      (!item.plural || matchingHeading(lines, strong, item)),
  );
  const all = [...strong, ...possible].sort((a, b) => a.index - b.index);

  return possible.filter((item) => {
    const behind = possibleSequence(lines, all, item);
    const next = all.find((other) => other.index > item.index);
    const body = lines.slice(item.index + 1, next?.index ?? item.index + 451);

    return behind || startsSet(body);
  });
}

function hasBody(lines: Line[], item: Anchor) {
  const line = lines[item.index];
  const opening = line?.text.slice(item.offset) || lines[item.index + 1]?.text || "";

  return prose.test(opening) && !option.test(opening);
}

function compatible(item: Anchor, strong: Anchor[]) {
  const previous = strong.findLast((entry) => entry.index < item.index);
  const next = strong.find((entry) => entry.index > item.index);

  return (
    (!previous || previous.number < item.number) && (!next || next.number > item.number)
  );
}

function possibleSequence(lines: Line[], all: Anchor[], item: Anchor) {
  return all.some((other) => {
    const forward = item.index < other.index;
    const [left, right] = forward ? [item, other] : [other, item];
    const a = lines[left.index];
    const b = lines[right.index];

    if (
      !a ||
      !b ||
      right.index - left.index > 450 ||
      right.number !== left.number + 1
    ) {
      return false;
    }

    if (a.column === b.column && Math.abs(a.box[0] - b.box[0]) > 18) {
      return false;
    }

    return startsSet(lines.slice(left.index + 1, right.index));
  });
}

export function startsSet(lines: Line[]) {
  const letters = lines.flatMap((line) => {
    const match = option.exec(line.text);

    return match?.[1] ? [match[1].toUpperCase()] : [];
  });

  return letters.length >= 2 && letters[0] === "A" && letters[1] === "B";
}

function matchingHeading(lines: Line[], strong: Anchor[], item: Anchor) {
  const line = lines[item.index];
  const next = lines[item.index + 1];

  if (!line || !next || /^(?:a|até|e|[–—,/-])\s*\d/iu.test(next.text.trim())) {
    return false;
  }

  const height = line.box[3] - line.box[1];
  const bold = line.rich.startsWith("[b]");

  return strong.some((entry) => {
    const peer = lines[entry.index];

    if (
      !peer ||
      Math.abs(peer.page - line.page) > 3 ||
      !/^quest[ãa]o\s+\d{1,3}$/iu.test(peer.text.trim()) ||
      peer.rich.startsWith("[b]") !== bold ||
      Math.abs(peer.box[3] - peer.box[1] - height) > 1.5
    ) {
      return false;
    }

    if (peer.column === line.column) {
      return Math.abs(peer.box[0] - line.box[0]) < 5;
    }

    const stem = lines[entry.index + 1];

    return Boolean(
      stem &&
        next.column === line.column &&
        stem.column === peer.column &&
        Math.abs(next.box[0] - line.box[0] - (stem.box[0] - peer.box[0])) < 5,
    );
  });
}
