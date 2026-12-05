import type { BlockActivity, ContentBlock, SourceBlock } from "../blocks";
import { plainTextFromMarkup } from "../markup";
import { continuesCredit } from "./credits";

const endingLink = /(?:^|\s)https?:\/\/[^\s<>[\]]+-$/iu;
const linkTail = /^[a-z0-9][a-z0-9._~%-]*[/-][a-z0-9._~%/-]*\.?$/u;
const adaptation = /^\(adaptad[oa]s?\)\.?$/iu;
const unfinishedNote = /\(traduzid[oa]s? e$/iu;

export function joinSourceContinuation(
  source: ContentBlock | undefined,
  next: ContentBlock | undefined,
): SourceBlock | undefined {
  if (source?.type !== "source" || !source.text || next?.type !== "paragraph") {
    return;
  }

  const fragment = next.text.trim();

  if (
    next.role !== "body" ||
    !sameActivity(source.activity, next.activity) ||
    !fragment ||
    fragment.length > 140 ||
    /[\r\n]/u.test(fragment)
  ) {
    return;
  }

  const original = source.text.trimEnd();
  const reference = plainTextFromMarkup(original.slice(-240));
  const tail = plainTextFromMarkup(fragment);
  const separator = continuationSeparator(reference, tail);

  if (separator !== undefined) {
    return { ...source, text: original + separator + fragment };
  }
}

function sameActivity(first?: BlockActivity, second?: BlockActivity) {
  return (
    first === second ||
    (first !== undefined &&
      second !== undefined &&
      first.kind === second.kind &&
      first.id === second.id &&
      first.title === second.title &&
      first.appendTo === second.appendTo &&
      first.retain === second.retain)
  );
}

function continuationSeparator(reference: string, tail: string) {
  if (endingLink.test(reference) && linkTail.test(tail)) {
    return "";
  }

  if (!reference || /[.!?;:)]$/u.test(reference)) {
    return;
  }

  if (adaptation.test(tail) || continuesCredit(reference, tail)) {
    return " ";
  }

  if (unfinishedNote.test(reference) && /^adaptad[oa]s?\)\.?$/iu.test(tail)) {
    return " ";
  }
}
