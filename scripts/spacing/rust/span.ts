const raw = /(?:br|cr|r)(#*)"/y;
const string = /(?:b|c)?"/y;
const character = /b?'(?:[^'\\\r\n]|\\(?:u\{[\da-fA-F_]+\}|x[\da-fA-F]{2}|.))'/uy;
const word = /[\p{ID_Start}_][\p{ID_Continue}]*/uy;

export function tokenEnd(source: string, start: number): number {
  if (source.startsWith("//", start)) {
    const end = source.indexOf("\n", start);
    return end < 0 ? source.length : end;
  }
  if (source.startsWith("/*", start)) {
    return blockCommentEnd(source, start);
  }

  raw.lastIndex = string.lastIndex = character.lastIndex = word.lastIndex = start;
  const marker = raw.exec(source);
  if (marker) {
    const closing = `"${marker[1]}`;
    const end = source.indexOf(closing, raw.lastIndex);
    return end < 0 ? source.length : end + closing.length;
  }
  if (string.test(source)) {
    return quotedEnd(source, string.lastIndex);
  }
  if (character.test(source)) {
    return character.lastIndex;
  }
  if (word.test(source)) {
    return word.lastIndex;
  }

  return start + 1;
}

function blockCommentEnd(source: string, start: number): number {
  let cursor = start + 2;
  let depth = 1;
  while (cursor < source.length && depth > 0) {
    if (source.startsWith("/*", cursor)) {
      depth++;
      cursor += 2;
    } else if (source.startsWith("*/", cursor)) {
      depth--;
      cursor += 2;
    } else {
      cursor++;
    }
  }

  return cursor;
}

function quotedEnd(source: string, start: number): number {
  let cursor = start;
  while (cursor < source.length) {
    const ch = source[cursor++];
    if (ch === '"') {
      return cursor;
    }
    if (ch === "\\") {
      cursor++;
    }
  }

  return source.length;
}
