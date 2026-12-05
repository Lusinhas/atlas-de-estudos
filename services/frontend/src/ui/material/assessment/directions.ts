import { plainTextFromMarkup } from "@atlas/core";

const task = /\b(?:redija|escreva|elabore|produza|desenvolva|discorra)\b/iu;
const lead = /^(?:com base|a partir|considerando)\b/iu;

export function writingTask(input: string) {
  return startsTask(plainTextFromMarkup(input).trim());
}

export function direction(input: string) {
  const text = plainTextFromMarkup(input).trim();

  return (
    /^(?:leia|observe|analise|considere|compare)\b/iu.test(text) || startsTask(text)
  );
}

export function introducesExcerpt(input: string) {
  const text = plainTextFromMarkup(input).trim();

  if (
    /^para (?:responder|resolver) (?:(?:às?|aos?|as?|os?) )?(?:quest(?:ão|ões)|item|itens)\b[^.!?]{0,110},?\s+(?:leia|observe|considere|analise|compare|use|utilize)\b/iu.test(
      text,
    )
  ) {
    return true;
  }

  if (!/^(?:leia|observe|considere|analise|compare|use|utilize)\b/iu.test(text)) {
    return false;
  }

  return (
    /\b(?:para responder|responda|a seguir)\b/iu.test(text) ||
    /^(?:leia|considere|use|utilize) (?:o|os) (?:textos?|excertos?|fragmentos?|trechos?)(?: [ivxlcdm]+(?: e [ivxlcdm]+)?)?[.:]?$/iu.test(
      text,
    )
  );
}

function startsTask(text: string) {
  const action = task.exec(text);

  return Boolean(action && (action.index === 0 || lead.test(text)));
}
